<?php

namespace Tests\Feature;

use App\Models\AksesProduk;
use App\Models\KategoriProduk;
use App\Models\Produk;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminProductPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_product_without_pdf_and_with_optional_private_pdf(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create(['role' => 'Admin']);
        $this->actingAs($admin);

        $responseNoPdf = $this->post('/admin/produk/simpan', [
            'type' => 'kursus',
            'nama' => 'Kursus Dasar IoT',
            'tingkat' => 'Pemula',
            'harga' => '149000',
            'deskripsi' => 'Kursus tanpa PDF.',
            'youtube_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        ]);

        $responseNoPdf->assertRedirect(route('admin.kursus'));
        $this->assertDatabaseHas('produks', [
            'nama_produk' => 'Kursus Dasar IoT',
            'file_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            'pdf_url' => null,
        ]);

        $pdf = UploadedFile::fake()->create('modul-esp32.pdf', 200, 'application/pdf');
        $responseWithPdf = $this->post('/admin/produk/simpan', [
            'type' => 'produk-digital',
            'nama' => 'Modul ESP32 PDF',
            'tingkat' => 'Menengah',
            'harga' => '49000',
            'deskripsi' => 'Produk digital dengan lampiran PDF.',
            'pdf_file' => $pdf,
        ]);

        $responseWithPdf->assertRedirect(route('admin.produk-digital'));

        $product = Produk::where('nama_produk', 'Modul ESP32 PDF')->first();
        $this->assertNotNull($product);
        $this->assertNotNull($product->pdf_url);
        $this->assertStringStartsWith('product-pdfs/', $product->pdf_url);
        Storage::disk('local')->assertExists($product->pdf_url);

        // Admin can download private PDF via protected route
        $this->get("/admin/produk/produk-digital/{$product->id}/pdf")->assertOk();
    }

    public function test_admin_can_open_edit_page_and_update_pdf(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create(['role' => 'Admin']);
        $this->actingAs($admin);

        $kategori = KategoriProduk::create(['nama_kategori' => 'Digital Products']);
        $product = Produk::create([
            'id_kategori' => $kategori->id,
            'nama_produk' => 'Template Lama',
            'level' => 'Pemula',
            'format' => 'PDF',
            'deskripsi' => 'Deskripsi awal',
            'harga' => 25000,
        ]);

        $this->get("/admin/produk-digital/{$product->id}/edit")->assertOk();

        $newPdf = UploadedFile::fake()->create('panduan-baru.pdf', 150, 'application/pdf');
        $updateResponse = $this->post("/admin/produk/{$product->id}/update", [
            'type' => 'produk-digital',
            'nama' => 'Template Baru',
            'tingkat' => 'Menengah',
            'format' => 'PDF + ZIP',
            'harga' => '35000',
            'deskripsi' => 'Deskripsi diperbarui',
            'pdf_file' => $newPdf,
        ]);

        $updateResponse->assertRedirect(route('admin.produk-digital'));
        $product->refresh();
        $this->assertSame('Template Baru', $product->nama_produk);
        $this->assertNotNull($product->pdf_url);
        Storage::disk('local')->assertExists($product->pdf_url);
    }

    public function test_admin_can_create_and_edit_proyek_with_zip_and_pdf_and_canonical_level(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create(['role' => 'Admin']);
        $this->actingAs($admin);

        $zip = UploadedFile::fake()->create('kode-proyek.zip', 300, 'application/zip');
        $pdf = UploadedFile::fake()->create('dokumen-proyek.pdf', 150, 'application/pdf');

        $createResponse = $this->post('/admin/produk/simpan', [
            'type' => 'proyek',
            'nama' => 'Smart Grid Kampus',
            'tingkat' => 'Menengah',
            'harga' => '250000',
            'deskripsi' => 'Proyek monitoring smart grid.',
            'produk_file' => $zip,
            'pdf_file' => $pdf,
        ]);

        $createResponse->assertRedirect(route('admin.proyek'));

        $proyek = Produk::with('kategori')->where('nama_produk', 'Smart Grid Kampus')->first();
        $this->assertNotNull($proyek);
        $this->assertSame('Projects', $proyek->kategori?->nama_kategori);
        $this->assertNotNull($proyek->pdf_url);
        $this->assertNotNull($proyek->file_url);
        Storage::disk('local')->assertExists($proyek->pdf_url);
        Storage::disk('local')->assertExists($proyek->file_url);

        $this->get("/admin/proyek/{$proyek->id}/edit")->assertOk();

        // Even legacy alias 'Lanjut' is normalized to canonical 'Lanjutan'
        $updateResponse = $this->post("/admin/produk/{$proyek->id}/update", [
            'type' => 'proyek',
            'nama' => 'Smart Grid Kampus v2',
            'tingkat' => 'Lanjut',
            'harga' => '300000',
            'deskripsi' => 'Proyek diperbarui.',
        ]);

        $updateResponse->assertRedirect(route('admin.proyek'));
        $proyek->refresh();
        $this->assertSame('Smart Grid Kampus v2', $proyek->nama_produk);
        $this->assertSame('Lanjutan', $proyek->level);
    }

    public function test_admin_saves_all_database_fields_including_materis_and_updates_them(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create(['role' => 'Admin']);
        $this->actingAs($admin);

        $createResponse = $this->post('/admin/produk/simpan', [
            'type' => 'kursus',
            'nama' => 'Mikrokontroler STM32 Lanjutan',
            'tingkat' => 'Lanjutan',
            'format' => 'Video YouTube + Modul',
            'harga' => '199000',
            'deskripsi' => 'Belajar DMA, Timer PWM, dan FreeRTOS di STM32.',
            'persyaratan' => 'STM32CubeIDE terpasang di laptop.',
            'thumbnail_url' => '/images/stm32-thumb.png',
            'youtube_url' => 'https://www.youtube.com/watch?v=stm32MainVid',
            'manfaat' => json_encode([
                'Menguasai arsitektur interrupt NVIC dan DMA.',
                'Membangun firmware multitasking dengan FreeRTOS.',
            ]),
            'yang_didapatkan' => json_encode([
                'Video pembahasan studi kasus STM32',
                'Repository project STM32CubeIDE',
            ]),
            'materis' => json_encode([
                [
                    'judul_modul' => 'Modul 1',
                    'judul_materi' => 'Konfigurasi Clock & GPIO',
                    'deskripsi' => 'Setup awal RCC clock.',
                    'tipe' => 'video',
                    'konten_url' => 'https://youtu.be/lessonOne123',
                    'durasi' => '14:20',
                    'urutan' => 1,
                    'is_preview' => true,
                ],
                [
                    'judul_modul' => 'Modul 2',
                    'judul_materi' => 'Implementasi DMA UART',
                    'deskripsi' => 'Transfer data serial tanpa beban CPU.',
                    'tipe' => 'video',
                    'konten_url' => 'https://www.youtube.com/watch?v=lessonTwo456',
                    'durasi' => '22:10',
                    'urutan' => 2,
                    'is_preview' => false,
                ],
            ]),
        ]);

        $createResponse->assertRedirect(route('admin.kursus'));

        $course = Produk::with('materis')->where('nama_produk', 'Mikrokontroler STM32 Lanjutan')->first();
        $this->assertNotNull($course);
        $this->assertSame('STM32CubeIDE terpasang di laptop.', $course->persyaratan);
        $this->assertSame(['Menguasai arsitektur interrupt NVIC dan DMA.', 'Membangun firmware multitasking dengan FreeRTOS.'], $course->manfaat);
        $this->assertSame(['Video pembahasan studi kasus STM32', 'Repository project STM32CubeIDE'], $course->yang_didapatkan);
        $this->assertCount(2, $course->materis);
        $this->assertTrue($course->materis->first()->is_preview);

        // Edit page exposes full database columns and materis
        $this->get("/admin/kursus/{$course->id}/edit")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/TambahProduk')
                ->where('product.persyaratan', 'STM32CubeIDE terpasang di laptop.')
                ->has('product.materis', 2)
            );

        // Update keeps first materi and replaces second
        $firstMateriId = $course->materis->first()->id;
        $this->post("/admin/produk/{$course->id}/update", [
            'type' => 'kursus',
            'nama' => 'Mikrokontroler STM32 Lanjutan',
            'tingkat' => 'Lanjutan',
            'format' => 'Video YouTube + Modul',
            'harga' => '199000',
            'deskripsi' => 'Deskripsi terbaru.',
            'persyaratan' => 'STM32CubeIDE + ST-Link.',
            'youtube_url' => 'https://www.youtube.com/watch?v=stm32Updated',
            'manfaat' => ['Menguasai FreeRTOS'],
            'yang_didapatkan' => ['Source Code'],
            'materis' => [
                [
                    'id' => $firstMateriId,
                    'judul_modul' => 'Modul 1',
                    'judul_materi' => 'Clock & GPIO (Revisi)',
                    'deskripsi' => 'Revisi clock.',
                    'tipe' => 'video',
                    'konten_url' => 'https://youtu.be/lessonOneRev',
                    'durasi' => '15:00',
                    'urutan' => 1,
                    'is_preview' => false,
                ],
            ],
        ])->assertRedirect(route('admin.kursus'));

        $course->refresh();
        $course->load('materis');
        $this->assertCount(1, $course->materis);
        $this->assertSame('Clock & GPIO (Revisi)', $course->materis->first()->judul_materi);
        $this->assertSame('https://www.youtube.com/watch?v=stm32Updated', $course->file_url);
    }

    public function test_detail_pages_reflect_database_and_youtube_course_plays_after_unlock(): void
    {
        Storage::fake('local');
        Storage::disk('local')->put('product-pdfs/modul-course.pdf', '%PDF-1.4 MOCK PDF');
        Storage::disk('local')->put('digital-products/ebook-pcb.zip', 'ZIP DATA');

        $katCourse = KategoriProduk::create(['nama_kategori' => 'Courses']);
        $katDigital = KategoriProduk::create(['nama_kategori' => 'Digital Products']);

        $youtubeCourse = Produk::create([
            'id_kategori' => $katCourse->id,
            'nama_produk' => 'Kursus PLTS Off-Grid YouTube',
            'level' => 'Menengah',
            'format' => 'Video YouTube',
            'deskripsi' => 'Simulasi perancangan PLTS dari nol.',
            'manfaat' => ['Menghitung ukuran baterai dan inverter'],
            'yang_didapatkan' => ['Video pembelajaran penuh', 'Lampiran PDF rumus'],
            'persyaratan' => 'Kalkulator atau spreadsheet.',
            'harga' => 125000,
            'file_url' => 'https://www.youtube.com/watch?v=pltsDemo999',
            'pdf_url' => 'product-pdfs/modul-course.pdf',
        ]);

        $digitalProduct = Produk::create([
            'id_kategori' => $katDigital->id,
            'nama_produk' => 'Skematik PCB Inverter 1000W',
            'level' => 'Lanjutan',
            'format' => 'KiCad + PDF',
            'deskripsi' => 'Paket desain PCB lengkap.',
            'manfaat' => ['Mempercepat layout PCB daya tinggi'],
            'yang_didapatkan' => ['File KiCad PCB & BOM'],
            'persyaratan' => 'KiCad versi 7 atau lebih baru.',
            'harga' => 0,
            'file_url' => 'digital-products/ebook-pcb.zip',
            'pdf_url' => 'product-pdfs/modul-course.pdf',
        ]);

        $user = User::factory()->create(['role' => 'Customer']);

        // Unpurchased user sees DB metadata on /kursus/{id}, without leaking locked video/pdf URLs
        $this->actingAs($user)->get("/kursus/{$youtubeCourse->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/ProdukDetail')
                ->where('course.nama_produk', 'Kursus PLTS Off-Grid YouTube')
                ->where('course.persyaratan', 'Kalkulator atau spreadsheet.')
                ->where('course.video_url', null)
                ->where('course.pdf_download_url', null)
                ->where('initialIsUnlocked', false)
            );

        // Digital product detail shows DB values cleanly
        $this->actingAs($user)->get("/produk-digital/{$digitalProduct->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('ProdukDigital/Detail')
                ->where('initialProduct.nama_produk', 'Skematik PCB Inverter 1000W')
                ->where('initialProduct.persyaratan', 'KiCad versi 7 atau lebih baru.')
            );

        // Locked user cannot access /kursus-saya/materi or virtual lesson API or PDF endpoint
        $this->actingAs($user)->get("/kursus-saya/materi?course_id={$youtubeCourse->id}")->assertForbidden();
        $this->actingAs($user)->getJson("/api/courses/{$youtubeCourse->id}/lessons/0")->assertForbidden();
        $this->actingAs($user)->getJson("/api/products/{$youtubeCourse->id}/pdf")->assertForbidden();

        // Unlock course
        AksesProduk::create([
            'id_user' => $user->id,
            'id_produk' => $youtubeCourse->id,
            'status_akses' => 'Unlocked',
        ]);

        // Now detail page exposes YouTube video_url & pdf_download_url
        $this->actingAs($user)->get("/kursus/{$youtubeCourse->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('initialIsUnlocked', true)
                ->where('course.video_url', 'https://www.youtube.com/watch?v=pltsDemo999')
                ->where('course.pdf_download_url', url("/api/products/{$youtubeCourse->id}/pdf"))
            );

        // Course player page works even when Admin only filled produks.file_url (no separate ProdukMateri rows)
        $this->actingAs($user)->get("/kursus-saya/materi?course_id={$youtubeCourse->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('MateriBelajar')
                ->where('hasCourseAccess', true)
                ->where('initialCourse.video_url', 'https://www.youtube.com/watch?v=pltsDemo999')
                ->has('initialLessons', 1)
                ->where('initialLessons.0.konten_url', 'https://www.youtube.com/watch?v=pltsDemo999')
            );

        $this->actingAs($user)->getJson("/api/courses/{$youtubeCourse->id}/lessons/0")
            ->assertOk()
            ->assertJsonPath('data.lesson.konten_url', 'https://www.youtube.com/watch?v=pltsDemo999');

        // Unlocked user can download private PDF attachment
        $this->actingAs($user)->get("/api/products/{$youtubeCourse->id}/pdf")->assertOk();
    }
}

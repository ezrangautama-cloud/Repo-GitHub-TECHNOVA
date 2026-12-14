<?php

namespace Tests\Feature;

use App\Models\KategoriProduk;
use App\Models\Portofolio;
use App\Models\Produk;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class AdminProductPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_product_without_pdf_and_with_optional_pdf(): void
    {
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
        $this->assertStringStartsWith('/uploads/pdfs/', $product->pdf_url);

        if (file_exists(public_path(ltrim($product->pdf_url, '/')))) {
            @unlink(public_path(ltrim($product->pdf_url, '/')));
        }
    }

    public function test_admin_can_open_edit_page_and_update_pdf(): void
    {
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

        if (file_exists(public_path(ltrim($product->pdf_url, '/')))) {
            @unlink(public_path(ltrim($product->pdf_url, '/')));
        }
    }

    public function test_admin_can_create_and_edit_proyek_with_zip_and_pdf(): void
    {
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

        $proyek = Portofolio::where('judul_proyek', 'Smart Grid Kampus')->first();
        $this->assertNotNull($proyek);
        $this->assertNotNull($proyek->pdf_url);
        $this->assertNotNull($proyek->project_file_url);

        $this->get("/admin/proyek/{$proyek->id}/edit")->assertOk();

        $updateResponse = $this->post("/admin/produk/{$proyek->id}/update", [
            'type' => 'proyek',
            'nama' => 'Smart Grid Kampus v2',
            'tingkat' => 'Lanjut',
            'harga' => '300000',
            'deskripsi' => 'Proyek diperbarui.',
        ]);

        $updateResponse->assertRedirect(route('admin.proyek'));
        $proyek->refresh();
        $this->assertSame('Smart Grid Kampus v2', $proyek->judul_proyek);
        $this->assertSame('Lanjut', $proyek->level);

        if (file_exists(public_path(ltrim($proyek->pdf_url, '/')))) {
            @unlink(public_path(ltrim($proyek->pdf_url, '/')));
        }
        \Illuminate\Support\Facades\Storage::disk('local')->delete($proyek->project_file_url);
    }
}

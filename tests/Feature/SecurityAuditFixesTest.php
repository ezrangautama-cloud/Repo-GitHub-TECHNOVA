<?php

namespace Tests\Feature;

use App\Models\AksesProduk;
use App\Models\DetailTransaksi;
use App\Models\KategoriProduk;
use App\Models\Produk;
use App\Models\ProdukMateri;
use App\Models\Transaksi;
use App\Models\User;
use App\Notifications\KonsultasiBaruNotification;
use App\Notifications\ResetPasswordNotification;
use App\Notifications\VerifyEmailNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\URL;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SecurityAuditFixesTest extends TestCase
{
    use RefreshDatabase;

    public function test_email_verification_flow_protects_portal_and_activates_user(): void
    {
        Notification::fake();

        $user = User::factory()->unverified()->create([
            'name' => 'Peserta Baru',
            'email' => 'peserta.baru@technova.id',
            'role' => 'Customer',
        ]);

        $user->sendEmailVerificationNotification();
        Notification::assertSentTo($user, VerifyEmailNotification::class);

        // Unverified users are redirected to email verification notice on portal & checkout routes
        $this->actingAs($user)->get('/dashboard')->assertRedirect(route('verification.notice'));
        $this->actingAs($user)->get('/profil')->assertRedirect(route('verification.notice'));
        $this->actingAs($user)->get('/kursus-saya')->assertRedirect(route('verification.notice'));
        $this->actingAs($user)->get('/kursus-saya/materi')->assertRedirect(route('verification.notice'));
        $this->actingAs($user)->get('/layanan-saya')->assertRedirect(route('verification.notice'));
        $this->actingAs($user)->get('/checkout/qris')->assertRedirect(route('verification.notice'));

        $this->actingAs($user)->get('/email/verify')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Auth/VerifyEmail')
                ->where('email', 'peserta.baru@technova.id')
            );

        $verificationUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->getEmailForVerification())]
        );

        $this->actingAs($user)
            ->get($verificationUrl)
            ->assertRedirect('/checkout/qris');

        $this->assertNotNull($user->fresh()->email_verified_at);

        // Verified user can access dashboard & checkout routes
        $this->actingAs($user->fresh())->get('/dashboard')->assertOk();
    }

    public function test_forgot_password_sends_reset_email_and_allows_web_password_reset(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'reset.target@technova.id',
            'password' => Hash::make('oldpassword123'),
            'role' => 'Customer',
        ]);

        // Both Web and API forgot-password endpoints send ResetPasswordNotification
        $this->post('/forgot-password', ['email' => 'reset.target@technova.id'])
            ->assertRedirect();

        Notification::assertSentToTimes($user, ResetPasswordNotification::class, 1);

        $this->postJson('/api/forgot-password', ['email' => 'reset.target@technova.id'])
            ->assertOk();

        Notification::assertSentToTimes($user, ResetPasswordNotification::class, 2);

        $sentToken = '';
        Notification::assertSentTo($user, ResetPasswordNotification::class, function (ResetPasswordNotification $notification) use (&$sentToken): bool {
            $sentToken = $notification->token;

            return true;
        });

        $this->get("/reset-password/{$sentToken}?email=reset.target@technova.id")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Auth/ResetPassword')
                ->where('token', $sentToken)
                ->where('email', 'reset.target@technova.id')
            );

        $this->post('/reset-password', [
            'token' => $sentToken,
            'email' => 'reset.target@technova.id',
            'password' => 'newsecurepass123',
            'password_confirmation' => 'newsecurepass123',
        ])->assertRedirect(route('login'));

        $this->assertTrue(Hash::check('newsecurepass123', $user->fresh()->password));
        $this->assertFalse(Password::tokenExists($user->fresh(), $sentToken));
    }

    public function test_guest_and_customer_cannot_access_user_or_admin_protected_web_pages(): void
    {
        $customer = User::factory()->create(['role' => 'Customer']);
        $admin = User::factory()->create(['role' => 'Admin']);

        // Guests redirected to login for both portal and admin web pages
        foreach (['/dashboard', '/profil', '/kursus-saya', '/layanan-saya', '/checkout/qris', '/admin/kursus', '/admin/pesanan', '/admin/konsultasi'] as $url) {
            $this->get($url)->assertRedirect(route('login'));
        }

        // Customers blocked (403) from all admin web routes
        foreach (['/admin', '/admin/kursus', '/admin/materi', '/admin/produk-digital', '/admin/proyek', '/admin/pesanan', '/admin/konsultasi', '/admin/pengaturan'] as $adminUrl) {
            $this->actingAs($customer)->get($adminUrl)->assertStatus(403);
        }

        // Admin can open admin routes
        $this->actingAs($admin)->get('/admin/kursus')->assertOk();
        $this->actingAs($admin)->get('/admin/konsultasi')->assertOk();
        $this->actingAs($admin)->get('/admin/pesanan')->assertOk();
    }

    public function test_midtrans_webhook_and_sync_status_reject_mismatched_gross_amount(): void
    {
        Config::set('midtrans.server_key', 'SB-Mid-server-AUDITKEY');

        $user = User::factory()->create(['role' => 'Customer']);
        $kat = KategoriProduk::create(['nama_kategori' => 'Courses']);
        $course = Produk::create([
            'id_kategori' => $kat->id,
            'nama_produk' => 'Course Premium 250k',
            'level' => 'Menengah',
            'harga' => 250000,
        ]);

        $orderId = 'TRX-TAMPER-TEST-01';
        $trx = Transaksi::create([
            'order_id' => $orderId,
            'id_user' => $user->id,
            'total_harga' => 250000,
            'status_pembayaran' => 'pending',
            'tanggal_transaksi' => now(),
        ]);

        DetailTransaksi::create([
            'id_transaksi' => $trx->id,
            'id_produk' => $course->id,
            'harga_satuan' => 250000,
        ]);

        // Even with a valid SHA-512 signature for the tampered amount, mismatched gross_amount must fail
        $tamperedAmount = '1000.00';
        $statusCode = '200';
        $signature = hash('sha512', $orderId.$statusCode.$tamperedAmount.'SB-Mid-server-AUDITKEY');

        $this->postJson('/api/payment/notification', [
            'order_id' => $orderId,
            'status_code' => $statusCode,
            'gross_amount' => $tamperedAmount,
            'signature_key' => $signature,
            'transaction_status' => 'settlement',
        ])->assertStatus(400)
            ->assertJsonPath('message', 'Jumlah pembayaran (gross_amount) tidak sesuai dengan total transaksi.');

        $this->assertDatabaseHas('transaksis', [
            'order_id' => $orderId,
            'status_pembayaran' => 'pending',
        ]);
        $this->assertDatabaseMissing('akses_produks', [
            'id_user' => $user->id,
            'id_produk' => $course->id,
        ]);

        // Same check for sync-status endpoint
        Http::fake([
            "https://api.sandbox.midtrans.com/v2/{$orderId}/status" => Http::response([
                'order_id' => $orderId,
                'transaction_status' => 'settlement',
                'gross_amount' => '1000.00',
            ], 200),
        ]);

        Sanctum::actingAs($user);
        $this->getJson("/api/transactions/{$orderId}/sync-status")->assertStatus(502);
        $this->assertSame('pending', $trx->fresh()->status_pembayaran);
    }

    public function test_content_access_isolation_and_public_catalog_hide_file_url(): void
    {
        $owner = User::factory()->create(['role' => 'Customer']);
        $otherUser = User::factory()->create(['role' => 'Customer']);

        $katCourse = KategoriProduk::create(['nama_kategori' => 'Courses']);
        $katDigital = KategoriProduk::create(['nama_kategori' => 'Digital Products']);

        $unlockedCourse = Produk::create([
            'id_kategori' => $katCourse->id,
            'nama_produk' => 'Kursus Terbeli',
            'level' => 'Pemula',
            'harga' => 100000,
            'file_url' => 'https://youtube.com/secret-unlocked',
        ]);
        $lockedCourse = Produk::create([
            'id_kategori' => $katCourse->id,
            'nama_produk' => 'Kursus Terkunci',
            'level' => 'Lanjutan',
            'harga' => 300000,
            'file_url' => 'https://youtube.com/secret-locked',
        ]);
        ProdukMateri::create([
            'id_produk' => $lockedCourse->id,
            'judul_modul' => 'Modul Rahasia',
            'judul_materi' => 'Materi Berbayar',
            'tipe' => 'video',
            'konten_url' => 'https://youtube.com/locked-lesson',
            'urutan' => 1,
            'is_preview' => false,
        ]);

        Produk::create([
            'id_kategori' => $katDigital->id,
            'nama_produk' => 'Modul Rahasia PDF',
            'level' => 'Menengah',
            'harga' => 50000,
            'file_url' => 'digital-products/secret.pdf',
        ]);

        AksesProduk::create([
            'id_user' => $owner->id,
            'id_produk' => $unlockedCourse->id,
            'status_akses' => 'Unlocked',
        ]);

        // Public catalog SSR must never expose file_url
        $this->get('/kursus')->assertInertia(fn ($page) => $page
            ->missing('initialCourses.0.file_url')
        );
        $this->get('/produk-digital')->assertInertia(fn ($page) => $page
            ->missing('initialProducts.0.file_url')
        );

        // /kursus-saya only contains items unlocked for logged-in user
        $this->actingAs($owner)->get('/kursus-saya')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('initialCourses', 1)
                ->where('initialCourses.0.id', $unlockedCourse->id)
                ->has('initialProducts', 0)
            );

        // Another user cannot open locked course lesson page
        $this->actingAs($otherUser)
            ->get("/kursus-saya/materi?course_id={$lockedCourse->id}")
            ->assertStatus(403);
    }

    public function test_checkout_and_claim_free_reject_consulting_services_and_use_db_price(): void
    {
        $user = User::factory()->create(['role' => 'Customer']);
        $katService = KategoriProduk::create(['nama_kategori' => 'IoT & Electronics']);
        $katCourse = KategoriProduk::create(['nama_kategori' => 'Courses']);

        $service = Produk::create([
            'id_kategori' => $katService->id,
            'nama_produk' => 'Konsultasi Prototyping IoT',
            'harga' => 0,
        ]);

        $paidCourse = Produk::create([
            'id_kategori' => $katCourse->id,
            'nama_produk' => 'Kursus IoT Berbayar',
            'level' => 'Menengah',
            'harga' => 149000,
        ]);

        Sanctum::actingAs($user);

        // Reject service category in claim-free and checkout
        $this->postJson("/api/products/{$service->id}/claim-free")->assertStatus(422);
        $this->postJson('/api/checkout', ['id_produk' => $service->id])->assertStatus(422);

        // Client tampering with total_harga/harga in checkout payload is ignored; DB price is always used
        Config::set('midtrans.server_key', 'SB-Mid-server-AUDITKEY');
        Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
                'token' => 'mock-snap-token',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/mock-snap-token',
            ], 201),
        ]);

        $checkoutRes = $this->postJson('/api/checkout', [
            'id_produk' => $paidCourse->id,
            'harga' => 1,
            'total_harga' => 1,
        ]);

        $checkoutRes->assertStatus(201)
            ->assertJsonPath('data.total_harga', 149000);
    }

    public function test_level_tags_are_standardized_and_validated_to_pemula_menengah_lanjutan(): void
    {
        $admin = User::factory()->create(['role' => 'Admin']);
        $kat = KategoriProduk::create(['nama_kategori' => 'Courses']);

        // Legacy data inserted directly into DB gets standardized when migration runs
        $legacyProd = Produk::create([
            'id_kategori' => $kat->id,
            'nama_produk' => 'Legacy Course',
            'level' => 'BEGINNER, INTERMEDIATE',
            'harga' => 10000,
        ]);

        $migration = require base_path('database/migrations/2026_12_13_100000_standardize_product_and_portfolio_levels.php');
        $migration->up();

        $this->assertSame('Menengah', $legacyProd->fresh()->level);

        // Admin API accepts English aliases and stores Indonesian canonical tags, rejects invalid levels
        Sanctum::actingAs($admin);
        $this->postJson('/api/admin/products', [
            'id_kategori' => $kat->id,
            'nama_produk' => 'Course Invalid Level',
            'level' => 'Expert',
            'harga' => 50000,
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['level']);

        $okProd = $this->postJson('/api/admin/products', [
            'id_kategori' => $kat->id,
            'nama_produk' => 'Course Standard',
            'level' => 'BEGINNER',
            'harga' => 50000,
        ])->assertStatus(201);
        $this->assertSame('Pemula', $okProd->json('data.level'));
    }

    public function test_consultations_send_admin_email_notifications_and_api_courses_uses_course_controller(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => 'Admin', 'email' => 'admin.notif@technova.id']);

        $this->postJson('/api/contact', [
            'nama_pengirim' => 'Ahmad Klien',
            'email' => 'ahmad@klien.id',
            'no_whatsapp' => '081234567899',
            'pesan' => 'Butuh sistem akuisisi data sensor PLTS.',
            'tipe_konsultasi' => 'service',
        ])->assertStatus(201);

        Notification::assertSentToTimes($admin, KonsultasiBaruNotification::class, 1);

        $this->postJson('/api/services/request', [
            'tipe' => 'Prototipe & Proyek IoT',
            'nama' => 'Siti Pengaju',
            'email' => 'siti@klien.id',
            'deskripsi' => 'Ingin membuat monitoring suhu kandang ayam ESP32.',
        ])->assertStatus(201);

        Notification::assertSentToTimes($admin, KonsultasiBaruNotification::class, 2);

        $this->assertDatabaseHas('pesan_leads', [
            'nama_pengirim' => 'Siti Pengaju',
            'email' => 'siti@klien.id',
            'tipe_konsultasi' => 'service',
        ]);

        // /api/courses resolves to CourseController::index (contains is_unlocked & materis_count keys)
        $kat = KategoriProduk::create(['nama_kategori' => 'Courses']);
        Produk::create([
            'id_kategori' => $kat->id,
            'nama_produk' => 'ESP32 Course Check',
            'level' => 'Pemula',
            'harga' => 0,
        ]);

        $coursesRes = $this->getJson('/api/courses')->assertOk();
        $coursesRes->assertJsonStructure([
            'data' => [
                '*' => ['id', 'nama_produk', 'level', 'is_unlocked', 'materis_count'],
            ],
        ]);
    }

    public function test_proyek_detail_page_works_hides_private_files_and_catalog_sorting_works(): void
    {
        $this->assertFalse(Schema::hasTable('portofolios'));

        $katProjects = KategoriProduk::create(['nama_kategori' => 'Projects']);

        $oldCheap = Produk::create([
            'id_kategori' => $katProjects->id,
            'nama_produk' => 'Proyek Lama Gratis',
            'level' => 'Pemula',
            'format' => 'Rangkaian + Kode',
            'harga' => 0,
            'deskripsi' => 'Proyek gratis 1',
            'file_url' => 'digital-products/rahasia-1.zip',
            'pdf_url' => 'product-pdfs/rahasia-1.pdf',
        ]);
        $oldCheap->forceFill(['created_at' => now()->subDays(5)])->save();

        $newExpensive = Produk::create([
            'id_kategori' => $katProjects->id,
            'nama_produk' => 'Proyek Baru Berbayar',
            'level' => 'Lanjutan',
            'format' => 'ESP32 • MQTT • Grafana',
            'harga' => 250000,
            'deskripsi' => 'Proyek berbayar 2',
            'file_url' => 'digital-products/rahasia-2.zip',
            'pdf_url' => 'product-pdfs/rahasia-2.pdf',
        ]);
        $newExpensive->forceFill(['created_at' => now()])->save();

        // /proyek and /proyek/{id} load from produks (Projects) and omit private file_url / pdf_url
        $this->get('/proyek')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Proyek')
                ->has('initialProjects', 2)
                ->missing('initialProjects.0.file_url')
                ->missing('initialProjects.0.pdf_url')
            );

        $this->get("/proyek/{$newExpensive->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Proyek/Detail')
                ->where('initialProject.id', $newExpensive->id)
                ->missing('initialProject.file_url')
                ->missing('initialProject.pdf_url')
            );

        // Sorting & level filtering on /api/projects
        $this->getJson('/api/projects?sort=latest')
            ->assertOk()
            ->assertJsonPath('data.0.id', $newExpensive->id);

        $this->getJson('/api/projects?sort=oldest')
            ->assertOk()
            ->assertJsonPath('data.0.id', $oldCheap->id);

        $this->getJson('/api/projects?sort=price_low')
            ->assertOk()
            ->assertJsonPath('data.0.id', $oldCheap->id);

        $this->getJson('/api/projects?sort=price_high')
            ->assertOk()
            ->assertJsonPath('data.0.id', $newExpensive->id);

        $this->getJson('/api/projects?level=Lanjutan')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $newExpensive->id);
    }

    public function test_free_course_claim_persists_across_refresh_and_appears_in_kursus_saya(): void
    {
        $user = User::factory()->create(['role' => 'Customer']);
        $katCourse = KategoriProduk::create(['nama_kategori' => 'Courses']);
        $freeCourse = Produk::create([
            'id_kategori' => $katCourse->id,
            'nama_produk' => 'Pengantar IoT Gratis',
            'level' => 'Pemula',
            'format' => '4 materi',
            'deskripsi' => 'Kursus pengantar gratis.',
            'harga' => 0,
        ]);

        // Before claiming: initialIsUnlocked is false and Kursus Saya is empty
        $this->actingAs($user)->get("/kursus/{$freeCourse->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/ProdukDetail')
                ->where('initialIsUnlocked', false)
            );

        // Claim free course via API
        Sanctum::actingAs($user);
        $this->postJson("/api/products/{$freeCourse->id}/claim-free")
            ->assertOk()
            ->assertJsonPath('data.is_unlocked', true);

        // After refresh: initialIsUnlocked stays true and appears in /kursus-saya
        $this->actingAs($user)->get("/kursus/{$freeCourse->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('initialIsUnlocked', true)
            );

        $this->actingAs($user)->get('/kursus-saya')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('initialCourses', 1)
                ->where('initialCourses.0.id', $freeCourse->id)
            );
    }

    public function test_checkout_reuses_active_pending_snap_token_and_sandbox_webhook_fallback_unlocks_content(): void
    {
        Config::set('midtrans.server_key', 'SB-Mid-server-AUDITKEY');
        Config::set('midtrans.client_key', 'SB-Mid-client-AUDITKEY');
        Config::set('midtrans.is_production', false);
        Config::set('midtrans.allow_sandbox_api_fallback', true);

        $user = User::factory()->create(['role' => 'Customer']);
        $katCourse = KategoriProduk::create(['nama_kategori' => 'Courses']);
        $course = Produk::create([
            'id_kategori' => $katCourse->id,
            'nama_produk' => 'ESP32 Premium',
            'level' => 'Menengah',
            'harga' => 99000,
        ]);

        Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
                'token' => 'snap-token-first-only',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-first-only',
            ], 201),
            'https://api.sandbox.midtrans.com/v2/*/status' => function ($request) {
                preg_match('#/v2/([^/]+)/status#', $request->url(), $matches);

                return Http::response([
                    'order_id' => $matches[1] ?? '',
                    'transaction_status' => 'settlement',
                    'gross_amount' => '99000.00',
                    'payment_type' => 'bank_transfer',
                ], 200);
            },
        ]);

        Sanctum::actingAs($user);

        // First checkout creates transaction & calls Snap once
        $firstRes = $this->postJson('/api/checkout', ['id_produk' => $course->id])->assertStatus(201);
        $orderId = $firstRes->json('data.order_id');
        $this->assertSame('snap-token-first-only', $firstRes->json('data.snap_token'));

        // Refreshing checkout page reuses the exact same order_id & snap_token (no duplicate transaction!)
        $secondRes = $this->postJson('/api/checkout', ['id_produk' => $course->id])->assertOk();
        $this->assertSame($orderId, $secondRes->json('data.order_id'));
        $this->assertSame('snap-token-first-only', $secondRes->json('data.snap_token'));
        $this->assertTrue((bool) $secondRes->json('data.reused'));
        $this->assertSame(1, Transaksi::where('id_user', $user->id)->count());

        // Sandbox webhook with mismatched signature (e.g. signed by Midtrans prod key) verifies via Core API and unlocks!
        $this->postJson('/api/payment/notification', [
            'order_id' => $orderId,
            'status_code' => '200',
            'gross_amount' => '99000.00',
            'signature_key' => 'sandbox-mismatched-signature-key',
            'transaction_status' => 'settlement',
            'payment_type' => 'bank_transfer',
        ])->assertOk()
            ->assertJsonPath('status_pembayaran', 'success');

        $this->assertDatabaseHas('transaksis', [
            'order_id' => $orderId,
            'status_pembayaran' => 'success',
        ]);
        $this->assertDatabaseHas('akses_produks', [
            'id_user' => $user->id,
            'id_produk' => $course->id,
            'status_akses' => 'Unlocked',
        ]);

        // Visiting /checkout/qris for already-unlocked course redirects cleanly to /kursus-saya
        $this->actingAs($user)
            ->get("/checkout/qris?product_id={$course->id}")
            ->assertRedirect(route('kursus-saya'));
    }

    public function test_webhook_accepts_dedicated_midtrans_signature_key_and_surfaces_core_api_access_denied(): void
    {
        Config::set('midtrans.server_key', 'SB-Mid-server-SNAPONLY');
        Config::set('midtrans.signature_key', 'Mid-sig-DEDICATEDKEY');
        Config::set('midtrans.is_production', false);

        $user = User::factory()->create(['role' => 'Customer']);
        $katCourse = KategoriProduk::create(['nama_kategori' => 'Courses']);
        $course = Produk::create([
            'id_kategori' => $katCourse->id,
            'nama_produk' => 'Course Dedicated SigKey',
            'level' => 'Pemula',
            'harga' => 99000,
        ]);

        $orderId = 'TRX-SIGKEY-TEST-01';
        $trx = Transaksi::create([
            'order_id' => $orderId,
            'id_user' => $user->id,
            'total_harga' => 99000,
            'status_pembayaran' => 'pending',
            'tanggal_transaksi' => now(),
        ]);
        DetailTransaksi::create([
            'id_transaksi' => $trx->id,
            'id_produk' => $course->id,
            'harga_satuan' => 99000,
        ]);

        // Signed with dedicated MIDTRANS_SIGNATURE_KEY (not MIDTRANS_SERVER_KEY)
        $sig = hash('sha512', $orderId.'200'.'99000.00'.'Mid-sig-DEDICATEDKEY');

        $this->postJson('/api/payment/notification', [
            'order_id' => $orderId,
            'status_code' => '200',
            'gross_amount' => '99000.00',
            'signature_key' => $sig,
            'transaction_status' => 'settlement',
            'payment_type' => 'bank_transfer',
        ])->assertOk()
            ->assertJsonPath('status_pembayaran', 'success');

        $this->assertDatabaseHas('akses_produks', [
            'id_user' => $user->id,
            'id_produk' => $course->id,
            'status_akses' => 'Unlocked',
        ]);

        // Core API 403 Access denied surfaces an informative 502 error instead of silently staying pending
        Http::fake([
            "https://api.sandbox.midtrans.com/v2/{$orderId}/status" => Http::response([
                'error' => 'Access denied',
            ], 403),
        ]);

        Sanctum::actingAs($user);
        $this->getJson("/api/transactions/{$orderId}/sync-status")
            ->assertStatus(502);
    }
}

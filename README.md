# TECHNOVA

**TECHNOVA** adalah platform web pembelajaran dan solusi rekayasa teknik (*Internet of Things*, elektronika, sistem tertanam, dan Pembangkit Listrik Tenaga Surya / PLTS) yang dibangun menggunakan **Laravel 13**, **Inertia.js**, **React 19**, dan **Tailwind CSS v4**.

Platform ini menggabungkan katalog edukasi dan produk teknik, ruang belajar video YouTube terpadu, kalkulator rekayasa teknik interaktif, integrasi pembayaran **Midtrans Snap**, konsultasi WhatsApp, serta panel operasional Admin.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Struktur Direktori Penting](#struktur-direktori-penting)
- [Instalasi & Setup Lokal](#instalasi--setup-lokal)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Akun Demo Bawaan (Seeder)](#akun-demo-bawaan-seeder)
- [Ringkasan Rute Web & Endpoint API](#ringkasan-rute-web--endpoint-api)
- [Pengujian & Kualitas Kode](#pengujian--kualitas-kode)

---

## Fitur Utama

### 1. Katalog Edukasi & Produk Teknik (Dinamis dari Database)
- **Kursus (`/kursus`, `/kursus/{id}`)**: Pencarian, filter tingkat (`Pemula`, `Menengah`, `Lanjutan`), pengurutan terbaru/harga, rincian manfaat, yang didapatkan, persyaratan, pratinjau materi gratis, serta pemutar video YouTube tertanam pada ruang belajar (`/kursus-saya/materi`).
- **Produk Digital (`/produk-digital`, `/produk-digital/{id}`)**: Katalog modul, template, dan berkas teknik gratis maupun berbayar lengkap dengan klaim akses gratis, checkout, serta unduhan file privat aman setelah akses terbuka.
- **Proyek Teknik (`/proyek`, `/proyek/{id}`)**: Katalog studi kasus dan paket proyek rekayasa teknik (kategori `Projects` dalam tabel `produks`) dengan dukungan aktivasi gratis, pembelian, dan unduhan dokumentasi/kode sumber.
- **Lampiran PDF Privat**: Pengunduhan berkas PDF pendukung bagi pemilik akses terverifikasi dan Admin melalui `GET /api/products/{id}/pdf`.

### 2. Kalkulator Rekayasa Teknik (`/alat`)
- **Kalkulator Daya Listrik & Energi (`/alat/daya-listrik`)**: Menghitung konsumsi daya (Watt), pemakaian energi harian/bulanan (kWh), serta estimasi biaya listrik dengan daftar preset peralatan (`GET /api/tools/electrical/presets`, `POST /api/tools/calculate/electrical`), terhubung langsung dengan kalkulator PLTS.
- **Kalkulator Perencanaan PLTS (`/alat/plts`)**: Menghitung estimasi kapasitas panel surya, baterai, inverter, dan kebutuhan komponen PLTS (`GET /api/tools/solar/presets`, `POST /api/tools/calculate/solar`).
- **Kalkulator Resistor LED (`/alat/resistor-led`)**: Menghitung hambatan resistor ideal, rekomendasi nilai standar terdekat, dan rating daya (`GET /api/tools/led-resistor/presets`, `POST /api/tools/calculate/led-resistor`).

### 3. Autentikasi, Verifikasi Email & Google SSO
- Registrasi, login email/username, dan logout dengan proteksi sesi & token **Laravel Sanctum**.
- Verifikasi email wajib (`EmailVerificationRequest` & `VerifyEmailNotification`) serta alur lupa & reset kata sandi (`ResetPasswordNotification`).
- **Login dengan Google (SSO)** menggunakan **Laravel Socialite** (`/auth/google` & `/auth/google/callback`).

### 4. Pembayaran Midtrans Snap & Auto-Unlock Akses
- **Checkout Aman (`POST /api/checkout`)**: Total pembayaran dan detail produk dihitung langsung dari database server (mencegah manipulasi harga sisi klien), serta mendukung *reuse* Snap token aktif agar refresh halaman tidak membuat transaksi duplikat.
- **Webhook & Sinkronisasi Status (`POST /api/payment/notification`, `GET /api/transactions/{order_id}/sync-status`)**: Validasi *signature key* dan kecocokan nominal `gross_amount`, pembaruan status transaksi, pembukaan akses otomatis pada `akses_produks`, pengiriman email konfirmasi pembayaran (`PembayaranBerhasilMail` / `PembayaranBerhasilNotification`), serta kwitansi selesai bayar (`/checkout/sukses`).

### 5. Layanan, Konsultasi WhatsApp & Lead Tracking
- Halaman layanan (`/layanan`) dan formulir kontak/konsultasi (`/kontak`, `POST /api/contact`) dengan dukungan auto-prefill pengguna terautentikasi, pilihan topik & layanan terkait, nomor WhatsApp, serta panel **Konsultasi Cepat WhatsApp**.
- Penyimpanan pesan konsultasi pada tabel `pesan_leads` lengkap dengan kode tiket (`REQ-xxxxx`), pembuatan tautan WhatsApp otomatis (`WhatsAppService`), notifikasi email ke Admin (`KonsultasiBaruNotification`), notifikasi email balasan Admin ke pengirim (`BalasanKonsultasiNotification`), serta pelacakan status & balasan Admin oleh pengguna pada `/layanan-saya`.

### 6. Panel Admin (`/admin`)
- Pengelolaan **Kursus** (`/admin/kursus`), **Produk Digital** (`/admin/produk-digital`), dan **Proyek** (`/admin/proyek`).
- Formulir **Tambah & Edit Terpadu** (`/admin/{type}/tambah`, `/admin/{type}/{id}/edit`) untuk mengisi seluruh data database: judul, tingkatan standar (`Pemula` / `Menengah` / `Lanjutan`), format, harga, deskripsi, daftar `manfaat`, daftar `yang_didapatkan`, `persyaratan`, thumbnail, tautan video YouTube / berkas ZIP/kode, lampiran PDF privat, serta penyusun kurikulum (`produk_materis`).
- Pengelolaan **Pesanan & Transaksi** (`/admin/pesanan`), **Konsultasi & Prospek** (`/admin/konsultasi`, `/admin/prospek`) beserta pencatatan prospek manual, pembaruan status (`New` / `Follow Up` / `Closed`), balasan email & pintasan balas WhatsApp, serta statistik dan ekspor transaksi CSV (`/api/admin/dashboard`, `/api/admin/transactions/export`).

---

## Teknologi yang Digunakan

| Lapisan | Teknologi |
| --- | --- |
| **Backend** | PHP `^8.3`, Laravel Framework `^13.17`, Laravel Sanctum `^4.5`, Laravel Socialite `^5.33` |
| **Frontend** | React `^19.3.0`, Inertia.js (`inertiajs/inertia-laravel` `^3.5`, `@inertiajs/react` `^3.8.0`), Tailwind CSS `^4.0.0`, Vite `^8.0.0` |
| **Payment & Integrasi** | Midtrans Snap & Core API (`App\Services\MidtransService`), Google OAuth, WhatsApp Redirect (`App\Services\WhatsAppService`) |
| **Testing & Code Quality** | PHPUnit `^12.5.12`, Laravel Pint `^1.27` |

---

## Struktur Direktori Penting

```text
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Api/
│   │   │   │   ├── Admin/          # Dashboard, ProductManagement, LeadManagement, TransactionManagement
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── CalculatorController.php
│   │   │   │   ├── ContactLeadController.php
│   │   │   │   ├── CourseController.php
│   │   │   │   ├── DigitalProductController.php
│   │   │   │   ├── HomeController.php
│   │   │   │   ├── PaymentController.php
│   │   │   │   ├── ProjectController.php
│   │   │   │   ├── SearchController.php
│   │   │   │   └── ServiceController.php
│   │   │   ├── AdminProductPageController.php
│   │   │   └── GoogleController.php
│   │   └── Requests/
│   ├── Mail/                       # PembayaranBerhasilMail, SelamatDatangMail
│   ├── Models/                     # User, Produk, ProdukMateri, KategoriProduk, AksesProduk, Transaksi, DetailTransaksi, PesanLead
│   ├── Notifications/              # BalasanKonsultasiNotification, KonsultasiBaruNotification, PembayaranBerhasilNotification, VerifyEmailNotification, ResetPasswordNotification, UserBaruNotification
│   ├── Services/                   # CalculatorService, MidtransService, WhatsAppService
│   └── Support/                    # LevelNormalizer, ProductDetailFormatter
├── config/
│   ├── midtrans.php                # Konfigurasi kredensial dan endpoint Midtrans
│   └── services.php                # Konfigurasi Google OAuth & nomor WhatsApp tujuan
├── database/
│   ├── migrations/
│   └── seeders/                    # DatabaseSeeder, UserSeeder, TechnovaDataSeeder, TransaksiSeeder, DetailTransaksiSeeder
├── resources/js/
│   ├── Components/                 # Navbar, Footer, FilterDropdown, TablePagination, HardwareIllustration, WhatsAppFloating
│   ├── Layouts/                    # PortalLayout, AdminLayout
│   ├── Pages/                      # Welcome, About, Contact, Dashboard, Kursus, ProdukDigital, Proyek, Layanan, MateriBelajar, Admin/*, Checkout/*, Kalkulator/*, Auth/*
│   └── utils/                      # catalogSort.js, csrf.js, formatLevel.js, youtube.js
├── routes/
│   ├── api.php
│   └── web.php
└── tests/
    └── Feature/                    # Suite pengujian autentikasi, katalog, admin CRUD, kalkulator, pembayaran, dan keamanan
```

---

## Instalasi & Setup Lokal

### Prasyarat
- PHP `>= 8.3` beserta ekstensi standar Laravel (`pdo`, `mbstring`, `openssl`, `fileinfo`, dll.)
- Composer
- Node.js & npm
- Database SQLite (default di `.env.example`) atau MySQL/MariaDB

### Cara Cepat (Menggunakan Script `composer setup`)

```bash
git clone https://github.com/ezrangautama-cloud/Repo-GitHub-TECHNOVA.git
cd Repo-GitHub-TECHNOVA
touch database/database.sqlite
composer setup
php artisan db:seed
```

### Cara Manual Langkah demi Langkah

1. **Install dependensi backend dan frontend**
   ```bash
   composer install
   npm install
   ```

2. **Salin file environment & generate application key**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Siapkan database & jalankan migrasi + seeder**
   - Untuk SQLite (default): pastikan file database tersedia (`touch database/database.sqlite`), lalu jalankan migrasi & seeder.
   - Untuk MySQL: sesuaikan `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `.env`.
   ```bash
   touch database/database.sqlite
   php artisan migrate --seed
   ```

4. **Buat symbolic link storage (jika diperlukan untuk aset publik)**
   ```bash
   php artisan storage:link
   ```

5. **Jalankan server pengembangan**
   ```bash
   # Menjalankan Vite dev server + build frontend:
   npm run dev
   # atau build produksi:
   npm run build

   # Jika tidak menggunakan Laravel Herd / Valet:
   php artisan serve
   ```
   Atau gunakan script bawaan Laravel untuk menjalankan server, queue, log, dan Vite secara bersamaan:
   ```bash
   composer dev
   ```

---

## Konfigurasi Environment

Variabel lingkungan utama yang digunakan aplikasi (lihat [`.env.example`](.env.example), [`config/midtrans.php`](config/midtrans.php), dan [`config/services.php`](config/services.php)):

| Kategori | Variabel | Keterangan |
| --- | --- | --- |
| **Aplikasi & Mail** | `APP_URL`, `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS` | Digunakan untuk tautan verifikasi email, reset password, notifikasi pembayaran, notifikasi konsultasi baru ke Admin, dan email balasan konsultasi ke pengguna. |
| **Midtrans** | `MIDTRANS_MERCHANT_ID`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_SERVER_KEY`, `MIDTRANS_SIGNATURE_KEY`, `MIDTRANS_IS_PRODUCTION` | Kredensial Snap & Core API Midtrans (`false` untuk Sandbox, `true` untuk Production). |
| **Google SSO** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Kredensial OAuth 2.0 Google untuk tombol *Sign in with Google* (default callback `${APP_URL}/auth/google/callback`). |
| **WhatsApp** | `TECHNOVA_WHATSAPP_NUMBER` | Nomor WhatsApp bisnis tujuan untuk pengalihan konsultasi layanan (format `628...`). |

> **Catatan Webhook Lokal (Midtrans Sandbox):** Saat menguji pembayaran secara lokal, gunakan tunnel HTTPS (misalnya ngrok) yang mengarah ke server lokal lalu atur Payment Notification URL di dashboard Midtrans ke `https://<domain-anda>/api/payment/notification`.

---

## Akun Demo Bawaan (Seeder)

Berdasarkan `Database\Seeders\UserSeeder`:

| Role | Email | Kata Sandi | Akses |
| --- | --- | --- | --- |
| **Admin** | `admin@technova.id` | `password` | Panel Admin (`/admin/kursus`, produk digital, proyek, pesanan, konsultasi) |
| **Customer** | `user@technova.id` | `password` | Portal Pengguna (`/dashboard`, `/kursus-saya`, `/layanan-saya`, checkout) |

---

## Ringkasan Rute Web & Endpoint API

### Rute Web Utama (`routes/web.php`)
- **Publik**: `/`, `/kursus`, `/kursus/{id}`, `/produk-digital`, `/produk-digital/{id}`, `/proyek`, `/proyek/{id}`, `/layanan`, `/alat`, `/alat/daya-listrik`, `/alat/plts`, `/alat/resistor-led`, `/tentang`, `/kontak`
- **Autentikasi**: `/login`, `/register`, `/forgot-password`, `/reset-password/{token}`, `/email/verify`, `/auth/google`
- **Portal Pengguna (`auth`, `verified`)**: `/dashboard`, `/profil`, `/kursus-saya`, `/kursus-saya/materi`, `/layanan-saya`, `/checkout`, `/checkout/qris`, `/checkout/sukses`
- **Admin (`auth`, `admin`)**: `/admin/kursus`, `/admin/produk-digital`, `/admin/proyek`, `/admin/{type}/tambah`, `/admin/{type}/{id}/edit`, `/admin/pesanan`, `/admin/konsultasi`, `/admin/prospek`

### Endpoint API Utama (`routes/api.php`)
- **Autentikasi API**:
  - `POST /api/register`, `POST /api/login`, `POST /api/forgot-password`, `POST /api/reset-password`
  - `POST /api/logout`, `POST /api/email/verification-notification` (`auth:sanctum`)
- **Publik & Katalog**:
  - `GET /api/home`, `GET /api/search`
  - `GET /api/services`, `GET /api/services/{id}`, `POST /api/services/request`
  - `GET /api/courses`, `GET /api/courses/{id}`, `GET /api/courses/{id}/lessons/{lessonId}`
  - `GET /api/digital-products`, `GET /api/digital-products/{id}`, `GET /api/digital-products/{id}/download`
  - `GET /api/projects`, `GET /api/projects/{id}`, `GET /api/projects/{id}/download`
  - `GET /api/products/{id}/pdf`
  - `GET /api/tools/{electrical|solar|led-resistor}/presets`, `POST /api/tools/calculate/{electrical|solar|led-resistor}`
  - `POST /api/contact`, `POST /api/contact/quick-whatsapp`
  - `GET|POST /api/payment/notification`
- **Pengguna Terautentikasi (`auth:sanctum`)**:
  - `GET /api/me`, `GET /api/user/dashboard`, `GET /api/my-contents`
  - `GET /api/my-services`, `GET /api/my-services/{id}`
  - `POST /api/products/{id}/claim-free`, `POST /api/checkout`, `GET /api/transactions`, `GET /api/transactions/{order_id}`, `GET /api/transactions/{order_id}/sync-status`
- **Admin (`auth:sanctum`, `admin`)**:
  - `GET /api/admin/dashboard`, `GET /api/admin/search`
  - `apiResource /api/admin/products` + `/api/admin/products/{product}/materis`
  - `GET /api/admin/leads`, `POST /api/admin/leads`, `GET /api/admin/leads/{id}`, `PATCH /api/admin/leads/{id}/status`, `POST /api/admin/leads/{id}/respond`, `DELETE /api/admin/leads/{id}`
  - `GET /api/admin/transactions`, `GET /api/admin/transactions/export`, `POST /api/admin/transactions/{order_id}/verify-unlock`, `POST /api/admin/access-rights`

---

## Pengujian & Kualitas Kode

Jalankan seluruh suite pengujian PHPUnit dan build frontend dengan perintah berikut:

```bash
# Menjalankan seluruh Feature & Unit Test Laravel
php artisan test

# Mengecek standar gaya kode PHP pada file yang diubah (Laravel Pint)
vendor/bin/pint --dirty --test

# Build aset frontend produksi (Vite + React + Tailwind)
npm run build
```

> Suite pengujian otomatis proyek mencakup **99 test cases (913 assertions)** yang mencakup autentikasi, Google SSO, manajemen produk & materi admin, akses konten privat, kalkulator teknik, alur checkout & webhook Midtrans, kontak/konsultasi & balasan Admin, serta audit keamanan.

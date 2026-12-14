-- TECHNOVA MySQL / MariaDB Export for phpMyAdmin (Hostinger)
-- Generated automatically from Laravel migrations & database.sqlite

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Migration: 0001_01_01_000000_create_users_table.php
create table `users` (`id` bigint unsigned not null auto_increment primary key, `name` varchar(255) not null, `email` varchar(255) not null, `email_verified_at` timestamp null, `password` varchar(255) not null, `remember_token` varchar(100) null, `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `users` add unique `users_email_unique`(`email`);
create table `password_reset_tokens` (`email` varchar(255) not null, `token` varchar(255) not null, `created_at` timestamp null, primary key (`email`)) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
create table `sessions` (`id` varchar(255) not null, `user_id` bigint unsigned null, `ip_address` varchar(45) null, `user_agent` text null, `payload` longtext not null, `last_activity` int not null, primary key (`id`)) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `sessions` add index `sessions_user_id_index`(`user_id`);
alter table `sessions` add index `sessions_last_activity_index`(`last_activity`);

-- Migration: 0001_01_01_000001_create_cache_table.php
create table `cache` (`key` varchar(255) not null, `value` mediumtext not null, `expiration` bigint not null, primary key (`key`)) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `cache` add index `cache_expiration_index`(`expiration`);
create table `cache_locks` (`key` varchar(255) not null, `owner` varchar(255) not null, `expiration` bigint not null, primary key (`key`)) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `cache_locks` add index `cache_locks_expiration_index`(`expiration`);

-- Migration: 0001_01_01_000002_create_jobs_table.php
create table `jobs` (`id` bigint unsigned not null auto_increment primary key, `queue` varchar(255) not null, `payload` longtext not null, `attempts` smallint unsigned not null, `reserved_at` int unsigned null, `available_at` int unsigned not null, `created_at` int unsigned not null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `jobs` add index `jobs_queue_index`(`queue`);
create table `job_batches` (`id` varchar(255) not null, `name` varchar(255) not null, `total_jobs` int not null, `pending_jobs` int not null, `failed_jobs` int not null, `failed_job_ids` longtext not null, `options` mediumtext null, `cancelled_at` int null, `created_at` int not null, `finished_at` int null, primary key (`id`)) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
create table `failed_jobs` (`id` bigint unsigned not null auto_increment primary key, `uuid` varchar(255) not null, `connection` varchar(255) not null, `queue` varchar(255) not null, `payload` longtext not null, `exception` longtext not null, `failed_at` timestamp not null default CURRENT_TIMESTAMP) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `failed_jobs` add index `failed_jobs_connection_queue_failed_at_index`(`connection`, `queue`, `failed_at`);
alter table `failed_jobs` add unique `failed_jobs_uuid_unique`(`uuid`);

-- Migration: 2026_10_08_120344_create_personal_access_tokens_table.php
create table `personal_access_tokens` (`id` bigint unsigned not null auto_increment primary key, `tokenable_type` varchar(255) not null, `tokenable_id` bigint unsigned not null, `name` text not null, `token` varchar(64) not null, `abilities` text null, `last_used_at` timestamp null, `expires_at` timestamp null, `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `personal_access_tokens` add index `personal_access_tokens_tokenable_type_tokenable_id_index`(`tokenable_type`, `tokenable_id`);
alter table `personal_access_tokens` add unique `personal_access_tokens_token_unique`(`token`);
alter table `personal_access_tokens` add index `personal_access_tokens_expires_at_index`(`expires_at`);

-- Migration: 2026_10_08_120350_create_portofolios_table.php
create table `portofolios` (`id` bigint unsigned not null auto_increment primary key, `judul_proyek` varchar(255) not null, `deskripsi` text null, `file_url` varchar(255) null, `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;

-- Migration: 2026_10_08_120351_create_kategori_produks_table.php
create table `kategori_produks` (`id` bigint unsigned not null auto_increment primary key, `nama_kategori` varchar(255) not null, `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;

-- Migration: 2026_10_08_120352_create_produks_table.php
create table `produks` (`id` bigint unsigned not null auto_increment primary key, `id_kategori` bigint unsigned not null, `nama_produk` varchar(255) not null, `deskripsi` text null, `harga` decimal(15, 2) not null default '0', `file_url` varchar(255) null, `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `produks` add constraint `produks_id_kategori_foreign` foreign key (`id_kategori`) references `kategori_produks` (`id`) on delete cascade;

-- Migration: 2026_10_22_092513_add_role_and_no_whatsapp_to_users_table.php
alter table `users` add `role` varchar(255) not null default 'Customer' after `password`;
alter table `users` add `no_whatsapp` varchar(255) null after `role`;

-- Migration: 2026_10_22_092518_add_fields_to_portofolios_table.php
alter table `portofolios` add `kategori` varchar(255) null after `judul_proyek`;
alter table `portofolios` add `teknologi` varchar(255) null after `deskripsi`;

-- Migration: 2026_10_22_092519_add_level_and_format_to_produks_table.php
alter table `produks` add `level` varchar(255) null after `nama_produk`;
alter table `produks` add `format` varchar(255) null after `level`;

-- Migration: 2026_10_22_092520_create_akses_produks_table.php
create table `akses_produks` (`id` bigint unsigned not null auto_increment primary key, `id_user` bigint unsigned not null, `id_produk` bigint unsigned not null, `status_akses` varchar(255) not null default 'Locked', `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `akses_produks` add constraint `akses_produks_id_user_foreign` foreign key (`id_user`) references `users` (`id`) on delete cascade;
alter table `akses_produks` add constraint `akses_produks_id_produk_foreign` foreign key (`id_produk`) references `produks` (`id`) on delete cascade;

-- Migration: 2026_11_05_123441_create_pesan_leads_table.php
create table `pesan_leads` (`id` bigint unsigned not null auto_increment primary key, `id_user` bigint unsigned null, `nama_pengirim` varchar(255) not null, `no_whatsapp` varchar(255) not null, `pesan` text not null, `status_lead` varchar(255) not null default 'New', `tipe_konsultasi` varchar(255) null, `data_tambahan` json null, `tanggal_pesan` timestamp null, `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `pesan_leads` add constraint `pesan_leads_id_user_foreign` foreign key (`id_user`) references `users` (`id`) on delete set null;

-- Migration: 2026_11_13_024617_create_transaksis_table.php
create table `transaksis` (`id` bigint unsigned not null auto_increment primary key, `order_id` varchar(255) not null, `id_user` bigint unsigned not null, `total_harga` decimal(15, 2) not null default '0', `status_pembayaran` varchar(255) not null default 'pending', `metode_pembayaran` varchar(255) null, `snap_token` varchar(255) null, `snap_redirect_url` text null, `payload_midtrans` json null, `tanggal_transaksi` timestamp null, `paid_at` timestamp null, `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `transaksis` add constraint `transaksis_id_user_foreign` foreign key (`id_user`) references `users` (`id`) on delete cascade;
alter table `transaksis` add unique `transaksis_order_id_unique`(`order_id`);

-- Migration: 2026_11_13_024622_create_detail_transaksis_table.php
create table `detail_transaksis` (`id` bigint unsigned not null auto_increment primary key, `id_transaksi` bigint unsigned not null, `id_produk` bigint unsigned not null, `harga_satuan` decimal(15, 2) not null default '0', `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `detail_transaksis` add constraint `detail_transaksis_id_transaksi_foreign` foreign key (`id_transaksi`) references `transaksis` (`id`) on delete cascade;
alter table `detail_transaksis` add constraint `detail_transaksis_id_produk_foreign` foreign key (`id_produk`) references `produks` (`id`) on delete cascade;

-- Migration: 2026_11_25_095058_add_contact_and_response_fields_to_pesan_leads_table.php
alter table `pesan_leads` add `kode_permintaan` varchar(255) null after `id`;
alter table `pesan_leads` add `email` varchar(255) null after `nama_pengirim`;
alter table `pesan_leads` modify `no_whatsapp` varchar(255) null;
alter table `pesan_leads` add `admin_response` text null after `status_lead`;
alter table `pesan_leads` add `responded_by` bigint unsigned null after `admin_response`;
alter table `pesan_leads` add constraint `pesan_leads_responded_by_foreign` foreign key (`responded_by`) references `users` (`id`) on delete set null;
alter table `pesan_leads` add `responded_at` timestamp null after `responded_by`;
alter table `pesan_leads` add unique `pesan_leads_kode_permintaan_unique`(`kode_permintaan`);

-- Migration: 2026_11_25_095059_add_expired_at_to_transaksis_table.php
alter table `transaksis` add `expired_at` timestamp null after `tanggal_transaksi`;

-- Migration: 2026_11_25_095100_add_rich_fields_to_produks_table.php
alter table `produks` add `manfaat` json null after `deskripsi`;
alter table `produks` add `yang_didapatkan` json null after `manfaat`;
alter table `produks` add `persyaratan` text null after `yang_didapatkan`;
alter table `produks` add `thumbnail_url` varchar(255) null after `file_url`;

-- Migration: 2026_11_25_095101_add_level_and_harga_to_portofolios_table.php
alter table `portofolios` add `level` varchar(255) null after `kategori`;
alter table `portofolios` add `harga` decimal(15, 2) null after `level`;

-- Migration: 2026_11_25_095102_create_produk_materis_table.php
create table `produk_materis` (`id` bigint unsigned not null auto_increment primary key, `id_produk` bigint unsigned not null, `judul_modul` varchar(255) null, `judul_materi` varchar(255) not null, `deskripsi` text null, `tipe` varchar(255) not null default 'video', `konten_url` varchar(255) null, `durasi` varchar(255) null, `urutan` int unsigned not null default '1', `is_preview` tinyint(1) not null default '0', `created_at` timestamp null, `updated_at` timestamp null) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `produk_materis` add constraint `produk_materis_id_produk_foreign` foreign key (`id_produk`) references `produks` (`id`) on delete cascade;

-- Migration: 2026_11_26_073500_add_google_id_and_avatar_to_users_table.php
alter table `users` add `google_id` varchar(255) null after `email`;
alter table `users` add `avatar` varchar(255) null after `google_id`;
alter table `users` modify `password` varchar(255) null;
alter table `users` add unique `users_google_id_unique`(`google_id`);

-- Migration: 2026_11_26_073600_create_notifications_table.php
create table `notifications` (`id` char(36) not null, `type` varchar(255) not null, `notifiable_type` varchar(255) not null, `notifiable_id` bigint unsigned not null, `data` text not null, `read_at` timestamp null, `created_at` timestamp null, `updated_at` timestamp null, primary key (`id`)) default character set utf8mb4 collate 'utf8mb4_unicode_ci' engine = InnoDB;
alter table `notifications` add index `notifications_notifiable_type_notifiable_id_index`(`notifiable_type`, `notifiable_id`);

-- Data for table `akses_produks` (4 rows)
INSERT INTO `akses_produks` (`id`, `id_user`, `id_produk`, `status_akses`, `created_at`, `updated_at`) VALUES (1, 2, 9, 'Unlocked', '2026-11-26 06:59:07', '2026-11-26 06:59:07');
INSERT INTO `akses_produks` (`id`, `id_user`, `id_produk`, `status_akses`, `created_at`, `updated_at`) VALUES (2, 2, 10, 'Locked', '2026-11-26 06:59:07', '2026-11-26 06:59:07');
INSERT INTO `akses_produks` (`id`, `id_user`, `id_produk`, `status_akses`, `created_at`, `updated_at`) VALUES (3, 6, 1, 'Unlocked', '2026-12-04 08:37:48', '2026-12-04 08:37:48');
INSERT INTO `akses_produks` (`id`, `id_user`, `id_produk`, `status_akses`, `created_at`, `updated_at`) VALUES (4, 3, 1, 'Unlocked', '2026-12-04 08:44:55', '2026-12-04 08:44:55');

-- Data for table `detail_transaksis` (12 rows)
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (1, 1, 6, 149000, '2026-12-04 07:09:47', '2026-12-04 07:09:47');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (2, 2, 6, 149000, '2026-12-04 07:11:00', '2026-12-04 07:11:00');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (3, 3, 6, 149000, '2026-12-04 07:14:56', '2026-12-04 07:14:56');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (4, 4, 5, 99000, '2026-12-04 07:16:01', '2026-12-04 07:16:01');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (5, 5, 5, 99000, '2026-12-04 07:16:14', '2026-12-04 07:16:14');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (6, 6, 5, 99000, '2026-12-04 08:15:00', '2026-12-04 08:15:00');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (7, 7, 8, 149000, '2026-12-04 08:16:29', '2026-12-04 08:16:29');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (8, 8, 8, 149000, '2026-12-04 08:16:36', '2026-12-04 08:16:36');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (9, 9, 8, 149000, '2026-12-04 08:16:48', '2026-12-04 08:16:48');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (10, 10, 8, 149000, '2026-12-04 08:38:23', '2026-12-04 08:38:23');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (11, 11, 8, 149000, '2026-12-04 08:45:16', '2026-12-04 08:45:16');
INSERT INTO `detail_transaksis` (`id`, `id_transaksi`, `id_produk`, `harga_satuan`, `created_at`, `updated_at`) VALUES (12, 12, 8, 149000, '2026-12-04 09:04:00', '2026-12-04 09:04:00');

-- Data for table `kategori_produks` (7 rows)
INSERT INTO `kategori_produks` (`id`, `nama_kategori`, `created_at`, `updated_at`) VALUES (1, 'IoT & Electronics', '2026-11-26 06:59:05', '2026-11-26 06:59:05');
INSERT INTO `kategori_produks` (`id`, `nama_kategori`, `created_at`, `updated_at`) VALUES (2, 'Instrumentation', '2026-11-26 06:59:05', '2026-11-26 06:59:05');
INSERT INTO `kategori_produks` (`id`, `nama_kategori`, `created_at`, `updated_at`) VALUES (3, 'Renewable Energy', '2026-11-26 06:59:05', '2026-11-26 06:59:05');
INSERT INTO `kategori_produks` (`id`, `nama_kategori`, `created_at`, `updated_at`) VALUES (4, 'Laboratory Solutions', '2026-11-26 06:59:05', '2026-11-26 06:59:05');
INSERT INTO `kategori_produks` (`id`, `nama_kategori`, `created_at`, `updated_at`) VALUES (5, 'Courses', '2026-11-26 06:59:05', '2026-11-26 06:59:05');
INSERT INTO `kategori_produks` (`id`, `nama_kategori`, `created_at`, `updated_at`) VALUES (6, 'Digital Products', '2026-11-26 06:59:05', '2026-11-26 06:59:05');
INSERT INTO `kategori_produks` (`id`, `nama_kategori`, `created_at`, `updated_at`) VALUES (7, 'Projects', '2026-12-02 14:04:30', '2026-12-02 14:04:30');

-- Data for table `portofolios` (3 rows)
INSERT INTO `portofolios` (`id`, `judul_proyek`, `deskripsi`, `file_url`, `created_at`, `updated_at`, `kategori`, `teknologi`, `level`, `harga`) VALUES (1, 'Sistem Monitoring Energi PLTS Kampus', 'Pengembangan sistem pemantauan daya listrik dan efisiensi panel surya berbasis IoT dengan logging data real-time.', '/images/portofolio/plts.jpg', '2026-11-26 06:59:07', '2026-12-02 14:04:38', 'Renewable Energy', 'ESP32, PZEM-004T, MQTT, InfluxDB, Grafana', 'Menengah', 149000);
INSERT INTO `portofolios` (`id`, `judul_proyek`, `deskripsi`, `file_url`, `created_at`, `updated_at`, `kategori`, `teknologi`, `level`, `harga`) VALUES (2, 'Digitalisasi Modul Praktikum Lab Instrumentasi', 'Perancangan jobsheet interaktif dan modul data acquisition untuk laboratorium teknik elektro dan fisika instrumen.', '/images/portofolio/lab.jpg', '2026-11-26 06:59:07', '2026-12-02 14:04:39', 'Laboratory Solutions', 'DAQ, LabVIEW, Python, Modbus RS485', 'Lanjutan', 199000);
INSERT INTO `portofolios` (`id`, `judul_proyek`, `deskripsi`, `file_url`, `created_at`, `updated_at`, `kategori`, `teknologi`, `level`, `harga`) VALUES (3, 'Smart Greenhouse Monitoring & Automation', 'Sistem pemantauan mikroklimat greenhouse otomatis untuk pengendalian kelembaban tanah, suhu, dan intensitas cahaya.', '/images/portofolio/greenhouse.jpg', '2026-11-26 06:59:07', '2026-12-02 14:04:39', 'IoT & Electronics', 'NodeMCU, DHT22, Capacitive Sensor, Cloud Dashboard', 'Pemula', 0);

-- Data for table `produk_materis` (5 rows)
INSERT INTO `produk_materis` (`id`, `id_produk`, `judul_modul`, `judul_materi`, `deskripsi`, `tipe`, `konten_url`, `durasi`, `urutan`, `is_preview`, `created_at`, `updated_at`) VALUES (1, 6, 'Arsitektur & alur kerja IoT', 'Pengenalan Arsitektur ESP32 & Sensor', 'Materi pengantar alur sensor, perangkat mikrokontroler, dan koneksi Wi-Fi.', 'video', 'https://www.youtube.com/watch?v=technova-esp32-modul-1', '12:30', 1, 1, '2026-12-02 14:04:31', '2026-12-02 14:04:31');
INSERT INTO `produk_materis` (`id`, `id_produk`, `judul_modul`, `judul_materi`, `deskripsi`, `tipe`, `konten_url`, `durasi`, `urutan`, `is_preview`, `created_at`, `updated_at`) VALUES (2, 6, 'Penyiapan lingkungan ESP32', 'Instalasi Arduino IDE & Board ESP32', 'Langkah penyiapan driver USB CP2102 dan board manager ESP32.', 'video', 'https://www.youtube.com/watch?v=technova-esp32-modul-2', '15:10', 2, 0, '2026-12-02 14:04:31', '2026-12-02 14:04:31');
INSERT INTO `produk_materis` (`id`, `id_produk`, `judul_modul`, `judul_materi`, `deskripsi`, `tipe`, `konten_url`, `durasi`, `urutan`, `is_preview`, `created_at`, `updated_at`) VALUES (3, 6, 'Integrasi & kalibrasi sensor', 'Kalibrasi Sensor Suhu & Kelembapan DHT22', 'Pelajari cara mengkalibrasi sensor suhu dan kelembapan DHT22 pada ESP32 untuk pembacaan akurat.', 'video', 'https://www.youtube.com/watch?v=technova-esp32-dht22', '18:42', 3, 0, '2026-12-02 14:04:31', '2026-12-02 14:04:31');
INSERT INTO `produk_materis` (`id`, `id_produk`, `judul_modul`, `judul_materi`, `deskripsi`, `tipe`, `konten_url`, `durasi`, `urutan`, `is_preview`, `created_at`, `updated_at`) VALUES (4, 13, 'Dasar IoT', 'Mengenal Internet of Things', 'Pengantar konsep dan contoh sehari-hari penerapan IoT.', 'video', 'https://www.youtube.com/watch?v=technova-intro-1', '10:00', 1, 1, '2026-12-02 14:04:31', '2026-12-02 14:04:31');
INSERT INTO `produk_materis` (`id`, `id_produk`, `judul_modul`, `judul_materi`, `deskripsi`, `tipe`, `konten_url`, `durasi`, `urutan`, `is_preview`, `created_at`, `updated_at`) VALUES (5, 13, 'Dasar IoT', 'Perangkat, sensor, dan konektivitas', 'Materi ringkas komponen utama sistem pemantauan.', 'video', 'https://www.youtube.com/watch?v=technova-intro-2', '11:20', 2, 1, '2026-12-02 14:04:32', '2026-12-02 14:04:32');

-- Data for table `produks` (16 rows)
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (1, 1, 'IoT & Electronics Prototyping', 'Connected systems, sensor integration, and rapid electronics prototyping built for real applications.', 0, NULL, '2026-11-26 06:59:05', '2026-11-26 06:59:05', NULL, 'Consultation & Development', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (2, 2, 'Instrumentation & DAQ System', 'Accurate measurement, data acquisition, and custom monitoring systems for research and industry.', 0, NULL, '2026-11-26 06:59:05', '2026-11-26 06:59:05', NULL, 'Consultation & Integration', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (3, 3, 'Renewable Energy & Solar PV Planning', 'Solar PV design, smart energy monitoring, and dependable battery system planning.', 0, NULL, '2026-11-26 06:59:05', '2026-11-26 06:59:05', NULL, 'Design & Sizing', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (4, 4, 'Digital Laboratory Solutions', 'Digital laboratories, practical modules, and connected monitoring for modern engineering education.', 0, NULL, '2026-11-26 06:59:05', '2026-11-26 06:59:05', NULL, 'Educational Modules', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (5, 5, 'Electronics Fundamentals', 'Dasar-dasar komponen elektronika, analisis rangkaian listrik, dan teknik pengukuran instrumen praktis.', 99000, 'https://www.youtube.com/watch?v=technova-electronics-fundamentals', '2026-11-26 06:59:05', '2026-12-02 14:04:30', 'BEGINNER', 'Video + PDF', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (6, 5, 'ESP32 for IoT', 'Pemrograman mikrokontroler ESP32, integrasi sensor digital/analog, protokol MQTT, dan dashboard cloud.', 149000, 'https://www.youtube.com/watch?v=technova-esp32-iot', '2026-11-26 06:59:05', '2026-12-02 14:04:30', 'BEGINNER, INTERMEDIATE', 'Video + Project', '[\"Menyiapkan lingkungan pemrograman dan menghubungkan ESP32.\",\"Membaca serta memeriksa data sensor untuk praktik IoT.\",\"Menyusun alur sensor, Wi-Fi, dan dasbor pemantauan sederhana.\"]', '[\"18 materi dalam 6 modul\",\"Video pembelajaran terstruktur\",\"Proyek praktik IoT\"]', 'Komputer dengan Arduino IDE, koneksi internet, ESP32, kabel USB, dan sensor untuk praktik.', NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (7, 5, 'IoT Monitoring System', 'Arsitektur end-to-end monitoring sistem industri secara real-time dengan database time-series.', 199000, 'https://www.youtube.com/watch?v=technova-iot-monitoring', '2026-11-26 06:59:05', '2026-12-02 14:04:31', 'INTERMEDIATE', 'Video + Project', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (8, 5, 'Solar PV Fundamentals', 'Prinsip kerja sel surya, perhitungan beban listrik, dimensi panel, solar charge controller, dan baterai.', 149000, 'https://www.youtube.com/watch?v=technova-solar-pv', '2026-11-26 06:59:05', '2026-12-02 14:04:31', 'BEGINNER', 'Video + Workbook', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (9, 6, 'Modul Praktikum IoT ESP32 (Jobsheet & Skematik)', 'Kumpulan 12 modul jobsheet praktikum IoT lengkap dengan skematik Fritzing, diagram pengkabelan, dan source code Arduino IDE siap pakai.', 49000, 'digital-products/modul-praktikum-iot-esp32.zip', '2026-11-26 06:59:07', '2026-11-26 06:59:07', 'BEGINNER, INTERMEDIATE', 'PDF + Code (ZIP)', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (10, 6, 'Template Simulasi Sistem Kendali & DAQ (MATLAB / Simulink)', 'Model simulasi akuisisi data dan kendali PID untuk sistem instrumentasi industri, pemodelan filter digital, dan kalibrasi sensor.', 75000, 'digital-products/template-simulasi-daq-matlab.zip', '2026-11-26 06:59:07', '2026-11-26 06:59:07', 'INTERMEDIATE', 'Simulink Model (.slx) + Guide (PDF)', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (11, 6, 'Jobsheet Praktikum Instrumentasi & Sensor Presisi', 'Panduan laboratorium untuk eksperimen penguat sinyal instrumentasi (INA128), pengkondisi sinyal jembatan Wheatstone, dan kalibrasi presisi.', 59000, 'digital-products/jobsheet-instrumentasi-sensor.pdf', '2026-11-26 06:59:07', '2026-11-26 06:59:07', 'INTERMEDIATE, ADVANCED', 'PDF + Datasheet', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (12, 6, 'Schematic & Gerber Files: Smart Energy Meter PLTS', 'Desain PCB 2-layer siap fabrikasi untuk modul monitoring daya listrik AC/DC dengan sensor PZEM-004T dan antarmuka komunikasi LoRa/WiFi.', 89000, 'digital-products/gerber-smart-energy-meter.zip', '2026-11-26 06:59:07', '2026-11-26 06:59:07', 'ADVANCED', 'Eagle / EasyEDA / Gerber (ZIP)', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (13, 5, 'Pengantar IoT', 'Kenali cara perangkat, sensor, dan internet saling terhubung. Mulai dari konsep dasar sebelum melangkah ke pemrograman ESP32.', 0, 'https://www.youtube.com/watch?v=technova-pengantar-iot', '2026-12-02 14:04:30', '2026-12-02 14:04:30', 'Pemula', '4 materi • Belajar mandiri', '[\"Memahami alur sensor, perangkat, jaringan, dan data.\",\"Membedakan fungsi perangkat keras dan perangkat lunak IoT.\",\"Menyusun gambaran sederhana sistem pemantauan.\"]', '[\"4 materi pengantar\",\"Rangkuman konsep IoT\",\"Latihan pemetaan sistem\"]', 'Cukup siapkan komputer atau ponsel dengan koneksi internet.', NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (14, 6, 'Templat Catatan Praktikum', 'Rapikan proses praktikum Anda. Catat tujuan, susunan alat, hasil pengukuran, dan kesimpulan dalam satu format yang mudah digunakan.', 0, 'digital-products/templat-catatan-praktikum.pdf', '2026-12-02 14:04:38', '2026-12-02 14:04:38', 'Pemula', 'PDF • Siap dicetak', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (15, 7, 'Panduan Sensor Dasar', 'Mulai praktik sensor dengan langkah yang mudah diikuti: kenali pin, rangkai komponen, lalu amati hasil pembacaan pertama Anda.', 0, 'digital-products/panduan-sensor-dasar.zip', '2026-12-02 14:04:38', '2026-12-02 14:04:38', 'Pemula', 'Rangkaian + Kode contoh', NULL, NULL, NULL, NULL);
INSERT INTO `produks` (`id`, `id_kategori`, `nama_produk`, `deskripsi`, `harga`, `file_url`, `created_at`, `updated_at`, `level`, `format`, `manfaat`, `yang_didapatkan`, `persyaratan`, `thumbnail_url`) VALUES (16, 7, 'Pemantauan Lingkungan ESP32', 'Pelajari alur pemantauan lingkungan berbasis ESP32, dari kebutuhan pengukuran dan integrasi sensor hingga penyajian data pada dasbor.', 99000, 'digital-products/pemantauan-lingkungan-esp32.zip', '2026-12-02 14:04:38', '2026-12-02 14:04:38', 'Menengah', 'IoT • Sensor • Wi-Fi • Dasbor', NULL, NULL, NULL, NULL);

-- Data for table `transaksis` (12 rows)
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (1, 'TRX-20261204070947-UPQDF', 3, 149000, 'pending', NULL, 'c1fdd0b2-da2e-47db-9f81-1f0da5ef5f2b', 'https://app.sandbox.midtrans.com/snap/v4/redirection/c1fdd0b2-da2e-47db-9f81-1f0da5ef5f2b', NULL, '2026-12-04 07:09:47', NULL, '2026-12-04 07:09:47', '2026-12-04 07:09:48', '2026-12-04 08:09:47');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (2, 'TRX-20261204071100-CKPSJ', 3, 149000, 'pending', NULL, 'a8bc5e1a-6ef9-4421-ab6c-fdb469c3f026', 'https://app.sandbox.midtrans.com/snap/v4/redirection/a8bc5e1a-6ef9-4421-ab6c-fdb469c3f026', NULL, '2026-12-04 07:11:00', NULL, '2026-12-04 07:11:00', '2026-12-04 07:11:01', '2026-12-04 08:11:00');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (3, 'TRX-20261204071456-GPUHY', 3, 149000, 'pending', NULL, '9dab7e22-a6cc-4071-b627-8881a6c89bd7', 'https://app.sandbox.midtrans.com/snap/v4/redirection/9dab7e22-a6cc-4071-b627-8881a6c89bd7', NULL, '2026-12-04 07:14:56', NULL, '2026-12-04 07:14:56', '2026-12-04 07:14:57', '2026-12-04 08:14:56');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (4, 'TRX-20261204071601-RSEUJ', 3, 99000, 'pending', NULL, 'f7a70200-fe52-41af-9a39-9d055a092829', 'https://app.sandbox.midtrans.com/snap/v4/redirection/f7a70200-fe52-41af-9a39-9d055a092829', NULL, '2026-12-04 07:16:01', NULL, '2026-12-04 07:16:01', '2026-12-04 07:16:02', '2026-12-04 08:16:01');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (5, 'TRX-20261204071614-HAIFH', 3, 99000, 'pending', NULL, 'b759f3ae-a941-4c72-8265-c36fba1bb887', 'https://app.sandbox.midtrans.com/snap/v4/redirection/b759f3ae-a941-4c72-8265-c36fba1bb887', NULL, '2026-12-04 07:16:14', NULL, '2026-12-04 07:16:14', '2026-12-04 07:16:15', '2026-12-04 08:16:14');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (6, 'TRX-20261204081500-NXABC', 3, 99000, 'pending', NULL, '272ccfe6-3e01-4a8f-9a12-f4aca8a9eff4', 'https://app.sandbox.midtrans.com/snap/v4/redirection/272ccfe6-3e01-4a8f-9a12-f4aca8a9eff4', NULL, '2026-12-04 08:15:00', NULL, '2026-12-04 08:15:00', '2026-12-04 08:15:01', '2026-12-04 09:15:00');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (7, 'TRX-20261204081629-3GKVF', 3, 149000, 'pending', NULL, '1535e5e0-00d4-4973-ac31-e074fed22a65', 'https://app.sandbox.midtrans.com/snap/v4/redirection/1535e5e0-00d4-4973-ac31-e074fed22a65', NULL, '2026-12-04 08:16:29', NULL, '2026-12-04 08:16:29', '2026-12-04 08:16:30', '2026-12-04 09:16:29');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (8, 'TRX-20261204081636-AL7A6', 3, 149000, 'pending', NULL, '854bb226-a05f-42a5-a309-3f1452aae81b', 'https://app.sandbox.midtrans.com/snap/v4/redirection/854bb226-a05f-42a5-a309-3f1452aae81b', NULL, '2026-12-04 08:16:36', NULL, '2026-12-04 08:16:36', '2026-12-04 08:16:37', '2026-12-04 09:16:36');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (9, 'TRX-20261204081648-KZJEE', 3, 149000, 'pending', NULL, 'f7b5becf-2cef-426f-a97f-495be424d306', 'https://app.sandbox.midtrans.com/snap/v4/redirection/f7b5becf-2cef-426f-a97f-495be424d306', NULL, '2026-12-04 08:16:48', NULL, '2026-12-04 08:16:48', '2026-12-04 08:16:49', '2026-12-04 09:16:48');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (10, 'TRX-20261204083823-RB5ZK', 6, 149000, 'pending', NULL, '399f8e93-a300-4a9b-a6ca-9979c5e81128', 'https://app.sandbox.midtrans.com/snap/v4/redirection/399f8e93-a300-4a9b-a6ca-9979c5e81128', NULL, '2026-12-04 08:38:23', NULL, '2026-12-04 08:38:23', '2026-12-04 08:38:24', '2026-12-04 09:38:23');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (11, 'TRX-20261204084516-AADYG', 3, 149000, 'pending', NULL, 'debbba5e-cabd-4f2c-8f5a-559b59ffdb0c', 'https://app.sandbox.midtrans.com/snap/v4/redirection/debbba5e-cabd-4f2c-8f5a-559b59ffdb0c', NULL, '2026-12-04 08:45:16', NULL, '2026-12-04 08:45:16', '2026-12-04 08:45:16', '2026-12-04 09:45:16');
INSERT INTO `transaksis` (`id`, `order_id`, `id_user`, `total_harga`, `status_pembayaran`, `metode_pembayaran`, `snap_token`, `snap_redirect_url`, `payload_midtrans`, `tanggal_transaksi`, `paid_at`, `created_at`, `updated_at`, `expired_at`) VALUES (12, 'TRX-20261204090400-FXN0Z', 3, 149000, 'pending', NULL, '1ee5821f-e168-4d8d-9451-dbd82ee012eb', 'https://app.sandbox.midtrans.com/snap/v4/redirection/1ee5821f-e168-4d8d-9451-dbd82ee012eb', NULL, '2026-12-04 09:04:00', NULL, '2026-12-04 09:04:00', '2026-12-04 09:04:01', '2026-12-04 10:04:00');

-- Data for table `users` (6 rows)
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `role`, `no_whatsapp`, `google_id`, `avatar`) VALUES (1, 'Admin Technova', 'admin@technova.id', NULL, '$2y$12$2BrgYAh.KRsQ08N0QaiPFeGiO9xgZ9AwE3CqgwwiDizFWVUcHfKja', NULL, '2026-11-26 06:59:04', '2026-12-02 14:04:29', 'Admin', '081234567890', NULL, NULL);
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `role`, `no_whatsapp`, `google_id`, `avatar`) VALUES (2, 'Mahasiswa Teknik', 'user@technova.id', NULL, '$2y$12$Q7amPR109lvrALovJ5Bvw.ORChK0yGnD4D5SuWcbwruDsxArrbaiO', NULL, '2026-11-26 06:59:05', '2026-12-02 14:04:30', 'Customer', '089876543210', NULL, NULL);
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `role`, `no_whatsapp`, `google_id`, `avatar`) VALUES (3, 'Salwa Dyah Nafla', 'salwadyahnafla@mail.ugm.ac.id', NULL, NULL, '5zmSGzgtgc1duFs7IqUJ7Sn8zFcX5L4zVrHhPkfcZcG3zF5pNiUK4O8LqDpo', '2026-11-26 09:37:34', '2026-11-26 09:37:34', 'Customer', NULL, '100823958460988637994', 'https://lh3.googleusercontent.com/a/ACg8ocIMOH7RtpmQTkfjSYxcbR6Dn2PPQSeNWbgeYCiQViosZtHnaA=s96-c');
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `role`, `no_whatsapp`, `google_id`, `avatar`) VALUES (4, 'salwa dodoli', 'osa@gmail.com', NULL, '$2y$12$b4G1vwFWy13dmDqGheyUX.SH2u9Ffu8caVIM98vemVvuy3GL8z6su', NULL, '2026-11-26 09:42:50', '2026-11-26 09:42:50', 'Customer', '089505252839', NULL, NULL);
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `role`, `no_whatsapp`, `google_id`, `avatar`) VALUES (5, 'binaytullah', 'bandeetosa@gmail.com', NULL, '$2y$12$rV/Jabh9FrDq4utdpnAtJ.Umxj46e1X6owlu0fjWZq66HboJbkuX6', NULL, '2026-11-26 09:59:24', '2026-11-26 09:59:24', 'Customer', '0989898989', NULL, NULL);
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `role`, `no_whatsapp`, `google_id`, `avatar`) VALUES (6, 'Salwa Dyah Nafla', 'sdyahnafla@gmail.com', NULL, NULL, 'E9wPiGCDQTN50h1CpkGm3WeW1rhQ6Jr95FUWFafHHDP9GzULFZgChEixZ127', '2026-12-02 13:50:48', '2026-12-02 13:50:48', 'Customer', NULL, '115638482389067749020', 'https://lh3.googleusercontent.com/a/ACg8ocKtl1e60ZK0kBLjC1B89Rgk_tVIW_FDBAVOOu_GQwRoXsfs0F3Z=s96-c');

-- Migration history
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (1, '0001_01_01_000000_create_users_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (2, '0001_01_01_000001_create_cache_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (3, '0001_01_01_000002_create_jobs_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (4, '2026_10_08_120344_create_personal_access_tokens_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (5, '2026_10_08_120350_create_portofolios_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (6, '2026_10_08_120351_create_kategori_produks_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (7, '2026_10_08_120352_create_produks_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (8, '2026_10_22_092513_add_role_and_no_whatsapp_to_users_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (9, '2026_10_22_092518_add_fields_to_portofolios_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (10, '2026_10_22_092519_add_level_and_format_to_produks_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (11, '2026_10_22_092520_create_akses_produks_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (12, '2026_11_05_123441_create_pesan_leads_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (13, '2026_11_13_024617_create_transaksis_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (14, '2026_11_13_024622_create_detail_transaksis_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (15, '2026_11_25_095058_add_contact_and_response_fields_to_pesan_leads_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (16, '2026_11_25_095059_add_expired_at_to_transaksis_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (17, '2026_11_25_095100_add_rich_fields_to_produks_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (18, '2026_11_25_095101_add_level_and_harga_to_portofolios_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (19, '2026_11_25_095102_create_produk_materis_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (20, '2026_11_26_073500_add_google_id_and_avatar_to_users_table', 1);
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (21, '2026_11_26_073600_create_notifications_table', 1);

SET FOREIGN_KEY_CHECKS = 1;
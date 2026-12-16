<?php

namespace Database\Seeders;

use App\Models\AksesProduk;
use App\Models\KategoriProduk;
use App\Models\Produk;
use App\Models\ProdukMateri;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class TechnovaDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Categories
        $katIot = KategoriProduk::firstOrCreate(['nama_kategori' => 'IoT & Electronics']);
        $katInstrumen = KategoriProduk::firstOrCreate(['nama_kategori' => 'Instrumentation']);
        $katEnergy = KategoriProduk::firstOrCreate(['nama_kategori' => 'Renewable Energy']);
        $katLab = KategoriProduk::firstOrCreate(['nama_kategori' => 'Laboratory Solutions']);
        $katCourses = KategoriProduk::firstOrCreate(['nama_kategori' => 'Courses']);
        $katDigital = KategoriProduk::firstOrCreate(['nama_kategori' => 'Digital Products']);
        $katProjects = KategoriProduk::firstOrCreate(['nama_kategori' => 'Projects']);

        // 2. Services (dibawah categories)
        $services = [
            [
                'id_kategori' => $katIot->id,
                'nama_produk' => 'IoT & Electronics Prototyping',
                'level' => null,
                'format' => 'Consultation & Development',
                'deskripsi' => 'Connected systems, sensor integration, and rapid electronics prototyping built for real applications.',
                'harga' => 0,
                'file_url' => null,
            ],
            [
                'id_kategori' => $katInstrumen->id,
                'nama_produk' => 'Instrumentation & DAQ System',
                'level' => null,
                'format' => 'Consultation & Integration',
                'deskripsi' => 'Accurate measurement, data acquisition, and custom monitoring systems for research and industry.',
                'harga' => 0,
                'file_url' => null,
            ],
            [
                'id_kategori' => $katEnergy->id,
                'nama_produk' => 'Renewable Energy & Solar PV Planning',
                'level' => null,
                'format' => 'Design & Sizing',
                'deskripsi' => 'Solar PV design, smart energy monitoring, and dependable battery system planning.',
                'harga' => 0,
                'file_url' => null,
            ],
            [
                'id_kategori' => $katLab->id,
                'nama_produk' => 'Digital Laboratory Solutions',
                'level' => null,
                'format' => 'Educational Modules',
                'deskripsi' => 'Digital laboratories, practical modules, and connected monitoring for modern engineering education.',
                'harga' => 0,
                'file_url' => null,
            ],
        ];

        foreach ($services as $srv) {
            Produk::updateOrCreate(
                ['nama_produk' => $srv['nama_produk']],
                $srv
            );
        }

        // 3. Courses (dibawah Courses category)
        $courses = [
            [
                'id_kategori' => $katCourses->id,
                'nama_produk' => 'Pengantar IoT',
                'level' => 'Pemula',
                'format' => '4 materi • Belajar mandiri',
                'deskripsi' => 'Kenali cara perangkat, sensor, dan internet saling terhubung. Mulai dari konsep dasar sebelum melangkah ke pemrograman ESP32.',
                'manfaat' => [
                    'Memahami alur sensor, perangkat, jaringan, dan data.',
                    'Membedakan fungsi perangkat keras dan perangkat lunak IoT.',
                    'Menyusun gambaran sederhana sistem pemantauan.',
                ],
                'yang_didapatkan' => [
                    '4 materi pengantar',
                    'Rangkuman konsep IoT',
                    'Latihan pemetaan sistem',
                ],
                'persyaratan' => 'Cukup siapkan komputer atau ponsel dengan koneksi internet.',
                'harga' => 0,
                'file_url' => 'https://www.youtube.com/watch?v=technova-pengantar-iot',
            ],
            [
                'id_kategori' => $katCourses->id,
                'nama_produk' => 'Electronics Fundamentals',
                'level' => 'Pemula',
                'format' => 'Video + PDF',
                'deskripsi' => 'Dasar-dasar komponen elektronika, analisis rangkaian listrik, dan teknik pengukuran instrumen praktis.',
                'harga' => 99000,
                'file_url' => 'https://www.youtube.com/watch?v=technova-electronics-fundamentals',
            ],
            [
                'id_kategori' => $katCourses->id,
                'nama_produk' => 'ESP32 for IoT',
                'level' => 'Menengah',
                'format' => 'Video + Project',
                'deskripsi' => 'Pemrograman mikrokontroler ESP32, integrasi sensor digital/analog, protokol MQTT, dan dashboard cloud.',
                'manfaat' => [
                    'Menyiapkan lingkungan pemrograman dan menghubungkan ESP32.',
                    'Membaca serta memeriksa data sensor untuk praktik IoT.',
                    'Menyusun alur sensor, Wi-Fi, dan dasbor pemantauan sederhana.',
                ],
                'yang_didapatkan' => [
                    '18 materi dalam 6 modul',
                    'Video pembelajaran terstruktur',
                    'Proyek praktik IoT',
                ],
                'persyaratan' => 'Komputer dengan Arduino IDE, koneksi internet, ESP32, kabel USB, dan sensor untuk praktik.',
                'harga' => 149000,
                'file_url' => 'https://www.youtube.com/watch?v=technova-esp32-iot',
            ],
            [
                'id_kategori' => $katCourses->id,
                'nama_produk' => 'IoT Monitoring System',
                'level' => 'Menengah',
                'format' => 'Video + Project',
                'deskripsi' => 'Arsitektur end-to-end monitoring sistem industri secara real-time dengan database time-series.',
                'harga' => 199000,
                'file_url' => 'https://www.youtube.com/watch?v=technova-iot-monitoring',
            ],
            [
                'id_kategori' => $katCourses->id,
                'nama_produk' => 'Solar PV Fundamentals',
                'level' => 'Pemula',
                'format' => 'Video + Workbook',
                'deskripsi' => 'Prinsip kerja sel surya, perhitungan beban listrik, dimensi panel, solar charge controller, dan baterai.',
                'harga' => 149000,
                'file_url' => 'https://www.youtube.com/watch?v=technova-solar-pv',
            ],
        ];

        foreach ($courses as $crs) {
            Produk::updateOrCreate(
                ['nama_produk' => $crs['nama_produk']],
                $crs
            );
        }

        // 3b. Sample Curriculum Lessons (ProdukMateri)
        $espCourse = Produk::where('nama_produk', 'ESP32 for IoT')->first();
        if ($espCourse !== null) {
            $espLessons = [
                [
                    'judul_modul' => 'Arsitektur & alur kerja IoT',
                    'judul_materi' => 'Pengenalan Arsitektur ESP32 & Sensor',
                    'deskripsi' => 'Materi pengantar alur sensor, perangkat mikrokontroler, dan koneksi Wi-Fi.',
                    'tipe' => 'video',
                    'konten_url' => 'https://www.youtube.com/watch?v=technova-esp32-modul-1',
                    'durasi' => '12:30',
                    'urutan' => 1,
                    'is_preview' => true,
                ],
                [
                    'judul_modul' => 'Penyiapan lingkungan ESP32',
                    'judul_materi' => 'Instalasi Arduino IDE & Board ESP32',
                    'deskripsi' => 'Langkah penyiapan driver USB CP2102 dan board manager ESP32.',
                    'tipe' => 'video',
                    'konten_url' => 'https://www.youtube.com/watch?v=technova-esp32-modul-2',
                    'durasi' => '15:10',
                    'urutan' => 2,
                    'is_preview' => false,
                ],
                [
                    'judul_modul' => 'Integrasi & kalibrasi sensor',
                    'judul_materi' => 'Kalibrasi Sensor Suhu & Kelembapan DHT22',
                    'deskripsi' => 'Pelajari cara mengkalibrasi sensor suhu dan kelembapan DHT22 pada ESP32 untuk pembacaan akurat.',
                    'tipe' => 'video',
                    'konten_url' => 'https://www.youtube.com/watch?v=technova-esp32-dht22',
                    'durasi' => '18:42',
                    'urutan' => 3,
                    'is_preview' => false,
                ],
            ];

            foreach ($espLessons as $lesson) {
                ProdukMateri::updateOrCreate(
                    [
                        'id_produk' => $espCourse->id,
                        'urutan' => $lesson['urutan'],
                    ],
                    $lesson
                );
            }
        }

        $introCourse = Produk::where('nama_produk', 'Pengantar IoT')->first();
        if ($introCourse !== null) {
            $introLessons = [
                [
                    'judul_modul' => 'Dasar IoT',
                    'judul_materi' => 'Mengenal Internet of Things',
                    'deskripsi' => 'Pengantar konsep dan contoh sehari-hari penerapan IoT.',
                    'tipe' => 'video',
                    'konten_url' => 'https://www.youtube.com/watch?v=technova-intro-1',
                    'durasi' => '10:00',
                    'urutan' => 1,
                    'is_preview' => true,
                ],
                [
                    'judul_modul' => 'Dasar IoT',
                    'judul_materi' => 'Perangkat, sensor, dan konektivitas',
                    'deskripsi' => 'Materi ringkas komponen utama sistem pemantauan.',
                    'tipe' => 'video',
                    'konten_url' => 'https://www.youtube.com/watch?v=technova-intro-2',
                    'durasi' => '11:20',
                    'urutan' => 2,
                    'is_preview' => true,
                ],
            ];

            foreach ($introLessons as $lesson) {
                ProdukMateri::updateOrCreate(
                    [
                        'id_produk' => $introCourse->id,
                        'urutan' => $lesson['urutan'],
                    ],
                    $lesson
                );
            }
        }

        // 4. Digital Products (dibawah Digital Products category)
        $digitalFiles = [
            'digital-products/templat-catatan-praktikum.pdf' => "TECHNOVA FREE TEMPLATE\nJudul: Templat Catatan Praktikum\nFormat: PDF Siap Cetak",
            'digital-products/modul-praktikum-iot-esp32.zip' => "TECHNOVA DIGITAL PRODUCT\nJudul: Modul Praktikum IoT ESP32\nFormat: PDF + Source Code ZIP\nVersi: 1.0\nHak Cipta: TECHNOVA Team",
            'digital-products/template-simulasi-daq-matlab.zip' => "TECHNOVA DIGITAL PRODUCT\nJudul: Template Simulasi Sistem Kendali & DAQ\nFormat: Simulink .slx + Guide PDF\nVersi: 2.1\nHak Cipta: TECHNOVA Team",
            'digital-products/jobsheet-instrumentasi-sensor.pdf' => "TECHNOVA DIGITAL PRODUCT\nJudul: Jobsheet Praktikum Instrumentasi & Sensor\nFormat: PDF Guidebook\nVersi: 1.2\nHak Cipta: TECHNOVA Team",
            'digital-products/gerber-smart-energy-meter.zip' => "TECHNOVA DIGITAL PRODUCT\nJudul: Schematic & Gerber Smart Energy Meter\nFormat: Gerber PCB + BOM CSV\nVersi: Rev B\nHak Cipta: TECHNOVA Team",
            'digital-products/panduan-sensor-dasar.zip' => "TECHNOVA FREE PROJECT\nJudul: Panduan Sensor Dasar\nFormat: PDF + Kode Contoh",
            'digital-products/pemantauan-lingkungan-esp32.zip' => "TECHNOVA PAID PROJECT\nJudul: Pemantauan Lingkungan ESP32\nFormat: Dokumentasi + Kode ESP32",
            'digital-products/monitoring-energi-plts-kampus.zip' => "TECHNOVA PAID PROJECT\nJudul: Sistem Monitoring Energi PLTS Kampus\nFormat: ESP32 + PZEM-004T + MQTT + Grafana",
            'digital-products/digitalisasi-modul-lab-instrumentasi.zip' => "TECHNOVA PAID PROJECT\nJudul: Digitalisasi Modul Praktikum Lab Instrumentasi\nFormat: DAQ + LabVIEW + Python + Modbus RS485",
            'digital-products/smart-greenhouse-automation.zip' => "TECHNOVA FREE PROJECT\nJudul: Smart Greenhouse Monitoring & Automation\nFormat: NodeMCU + DHT22 + Cloud Dashboard",
        ];

        foreach ($digitalFiles as $filePath => $content) {
            Storage::disk('local')->put($filePath, $content);
        }

        $digitalProducts = [
            [
                'id_kategori' => $katDigital->id,
                'nama_produk' => 'Templat Catatan Praktikum',
                'level' => 'Pemula',
                'format' => 'PDF • Siap dicetak',
                'deskripsi' => 'Rapikan proses praktikum Anda. Catat tujuan, susunan alat, hasil pengukuran, dan kesimpulan dalam satu format yang mudah digunakan.',
                'harga' => 0,
                'file_url' => 'digital-products/templat-catatan-praktikum.pdf',
            ],
            [
                'id_kategori' => $katDigital->id,
                'nama_produk' => 'Modul Praktikum IoT ESP32 (Jobsheet & Skematik)',
                'level' => 'Menengah',
                'format' => 'PDF + Code (ZIP)',
                'deskripsi' => 'Kumpulan 12 modul jobsheet praktikum IoT lengkap dengan skematik Fritzing, diagram pengkabelan, dan source code Arduino IDE siap pakai.',
                'harga' => 49000,
                'file_url' => 'digital-products/modul-praktikum-iot-esp32.zip',
            ],
            [
                'id_kategori' => $katDigital->id,
                'nama_produk' => 'Template Simulasi Sistem Kendali & DAQ (MATLAB / Simulink)',
                'level' => 'Menengah',
                'format' => 'Simulink Model (.slx) + Guide (PDF)',
                'deskripsi' => 'Model simulasi akuisisi data dan kendali PID untuk sistem instrumentasi industri, pemodelan filter digital, dan kalibrasi sensor.',
                'harga' => 75000,
                'file_url' => 'digital-products/template-simulasi-daq-matlab.zip',
            ],
            [
                'id_kategori' => $katDigital->id,
                'nama_produk' => 'Jobsheet Praktikum Instrumentasi & Sensor Presisi',
                'level' => 'Lanjutan',
                'format' => 'PDF + Datasheet',
                'deskripsi' => 'Panduan laboratorium untuk eksperimen penguat sinyal instrumentasi (INA128), pengkondisi sinyal jembatan Wheatstone, dan kalibrasi presisi.',
                'harga' => 59000,
                'file_url' => 'digital-products/jobsheet-instrumentasi-sensor.pdf',
            ],
            [
                'id_kategori' => $katDigital->id,
                'nama_produk' => 'Schematic & Gerber Files: Smart Energy Meter PLTS',
                'level' => 'Lanjutan',
                'format' => 'Eagle / EasyEDA / Gerber (ZIP)',
                'deskripsi' => 'Desain PCB 2-layer siap fabrikasi untuk modul monitoring daya listrik AC/DC dengan sensor PZEM-004T dan antarmuka komunikasi LoRa/WiFi.',
                'harga' => 89000,
                'file_url' => 'digital-products/gerber-smart-energy-meter.zip',
            ],
        ];

        foreach ($digitalProducts as $dp) {
            Produk::updateOrCreate(
                ['nama_produk' => $dp['nama_produk']],
                $dp
            );
        }

        // 4b. Purchasable/Free Projects (dibawah Projects category pada tabel produks)
        $projects = [
            [
                'id_kategori' => $katProjects->id,
                'nama_produk' => 'Panduan Sensor Dasar',
                'level' => 'Pemula',
                'format' => 'Rangkaian + Kode contoh',
                'deskripsi' => 'Mulai praktik sensor dengan langkah yang mudah diikuti: kenali pin, rangkai komponen, lalu amati hasil pembacaan pertama Anda.',
                'harga' => 0,
                'file_url' => 'digital-products/panduan-sensor-dasar.zip',
            ],
            [
                'id_kategori' => $katProjects->id,
                'nama_produk' => 'Smart Greenhouse Monitoring & Automation',
                'level' => 'Pemula',
                'format' => 'NodeMCU • DHT22 • Cloud Dashboard',
                'deskripsi' => 'Sistem pemantauan mikroklimat greenhouse otomatis untuk pengendalian kelembaban tanah, suhu, dan intensitas cahaya.',
                'harga' => 0,
                'file_url' => 'digital-products/smart-greenhouse-automation.zip',
            ],
            [
                'id_kategori' => $katProjects->id,
                'nama_produk' => 'Pemantauan Lingkungan ESP32',
                'level' => 'Menengah',
                'format' => 'IoT • Sensor • Wi-Fi • Dasbor',
                'deskripsi' => 'Pelajari alur pemantauan lingkungan berbasis ESP32, dari kebutuhan pengukuran dan integrasi sensor hingga penyajian data pada dasbor.',
                'harga' => 99000,
                'file_url' => 'digital-products/pemantauan-lingkungan-esp32.zip',
            ],
            [
                'id_kategori' => $katProjects->id,
                'nama_produk' => 'Sistem Monitoring Energi PLTS Kampus',
                'level' => 'Menengah',
                'format' => 'ESP32 • PZEM-004T • MQTT • Grafana',
                'deskripsi' => 'Pengembangan sistem pemantauan daya listrik dan efisiensi panel surya berbasis IoT dengan logging data real-time.',
                'harga' => 149000,
                'file_url' => 'digital-products/monitoring-energi-plts-kampus.zip',
            ],
            [
                'id_kategori' => $katProjects->id,
                'nama_produk' => 'Digitalisasi Modul Praktikum Lab Instrumentasi',
                'level' => 'Lanjutan',
                'format' => 'DAQ • LabVIEW • Python • Modbus RS485',
                'deskripsi' => 'Perancangan jobsheet interaktif dan modul data acquisition untuk laboratorium teknik elektro dan fisika instrumen.',
                'harga' => 199000,
                'file_url' => 'digital-products/digitalisasi-modul-lab-instrumentasi.zip',
            ],
        ];

        foreach ($projects as $prj) {
            Produk::updateOrCreate(
                ['nama_produk' => $prj['nama_produk']],
                $prj
            );
        }

        // 5. Testing akses produk
        $testCustomer = User::where('email', 'user@technova.id')->first();
        if ($testCustomer !== null) {
            $unlockedProduct = Produk::where('nama_produk', 'Modul Praktikum IoT ESP32 (Jobsheet & Skematik)')->first();
            if ($unlockedProduct !== null) {
                AksesProduk::updateOrCreate(
                    [
                        'id_user' => $testCustomer->id,
                        'id_produk' => $unlockedProduct->id,
                    ],
                    [
                        'status_akses' => 'Unlocked',
                    ]
                );
            }

            $lockedProduct = Produk::where('nama_produk', 'Template Simulasi Sistem Kendali & DAQ (MATLAB / Simulink)')->first();
            if ($lockedProduct !== null) {
                AksesProduk::updateOrCreate(
                    [
                        'id_user' => $testCustomer->id,
                        'id_produk' => $lockedProduct->id,
                    ],
                    [
                        'status_akses' => 'Locked',
                    ]
                );
            }
        }
    }
}

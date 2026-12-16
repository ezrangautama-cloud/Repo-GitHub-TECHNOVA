<?php

use App\Support\LevelNormalizer;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Pindahkan seluruh data dari tabel portofolios ke tabel produks (kategori Projects) lalu hapus tabel portofolios.
     */
    public function up(): void
    {
        if (! Schema::hasTable('portofolios')) {
            return;
        }

        $katProjectsId = DB::table('kategori_produks')
            ->where('nama_kategori', 'Projects')
            ->value('id');

        if ($katProjectsId === null) {
            $katProjectsId = DB::table('kategori_produks')->insertGetId([
                'nama_kategori' => 'Projects',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $rows = DB::table('portofolios')->orderBy('id')->get();

        foreach ($rows as $row) {
            $exists = DB::table('produks')
                ->where('id_kategori', $katProjectsId)
                ->where('nama_produk', $row->judul_proyek)
                ->exists();

            if ($exists) {
                continue;
            }

            $normalizedLevel = LevelNormalizer::normalize(isset($row->level) ? (string) $row->level : null);
            if (! in_array($normalizedLevel, LevelNormalizer::CANONICAL_LEVELS, true)) {
                $normalizedLevel = 'Pemula';
            }

            $format = ! empty($row->teknologi)
                ? (string) $row->teknologi
                : (! empty($row->kategori) ? (string) $row->kategori : 'Dokumentasi + Kode Proyek');

            DB::table('produks')->insert([
                'id_kategori' => $katProjectsId,
                'nama_produk' => (string) $row->judul_proyek,
                'level' => $normalizedLevel,
                'format' => mb_substr($format, 0, 100),
                'deskripsi' => (string) ($row->deskripsi ?? ''),
                'harga' => (float) ($row->harga ?? 0),
                'file_url' => property_exists($row, 'project_file_url') ? $row->project_file_url : null,
                'thumbnail_url' => $row->file_url ?? null,
                'pdf_url' => property_exists($row, 'pdf_url') ? $row->pdf_url : null,
                'created_at' => $row->created_at ?? now(),
                'updated_at' => $row->updated_at ?? now(),
            ]);
        }

        Schema::dropIfExists('portofolios');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasTable('portofolios')) {
            Schema::create('portofolios', function ($table): void {
                $table->id();
                $table->string('judul_proyek', 150);
                $table->string('kategori', 100)->nullable();
                $table->string('level', 100)->nullable();
                $table->decimal('harga', 12, 2)->default(0);
                $table->text('deskripsi');
                $table->string('teknologi', 255)->nullable();
                $table->string('file_url', 500)->nullable();
                $table->string('pdf_url', 500)->nullable();
                $table->string('project_file_url', 500)->nullable();
                $table->timestamps();
            });
        }
    }
};

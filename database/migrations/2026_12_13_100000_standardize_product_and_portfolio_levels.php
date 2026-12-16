<?php

use App\Support\LevelNormalizer;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Standardize all product and portfolio level tags into Pemula, Menengah, or Lanjutan.
     */
    public function up(): void
    {
        DB::table('produks')
            ->select(['id', 'level'])
            ->whereNotNull('level')
            ->orderBy('id')
            ->each(function (object $row): void {
                $normalized = LevelNormalizer::normalize((string) $row->level);

                if (in_array($normalized, LevelNormalizer::CANONICAL_LEVELS, true)) {
                    DB::table('produks')
                        ->where('id', $row->id)
                        ->update(['level' => $normalized]);
                }
            });

        if (Schema::hasTable('portofolios')) {
            DB::table('portofolios')
                ->select(['id', 'level'])
                ->whereNotNull('level')
                ->orderBy('id')
                ->each(function (object $row): void {
                    $normalized = LevelNormalizer::normalize((string) $row->level);

                    if (in_array($normalized, LevelNormalizer::CANONICAL_LEVELS, true)) {
                        DB::table('portofolios')
                            ->where('id', $row->id)
                            ->update(['level' => $normalized]);
                    }
                });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Level standardization is non-destructive canonical data cleanup.
    }
};

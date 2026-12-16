<?php

namespace App\Support;

use App\Models\Produk;
use App\Models\ProdukMateri;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

class ProductDetailFormatter
{
    /**
     * Tentukan status akses pengguna terhadap suatu produk/kursus/proyek.
     *
     * @return array{access_status: string, is_unlocked: bool}
     */
    public static function resolveAccess(?User $user, Produk $product): array
    {
        if ($user === null) {
            return [
                'access_status' => 'None',
                'is_unlocked' => false,
            ];
        }

        if ($user->isAdmin()) {
            return [
                'access_status' => 'Unlocked',
                'is_unlocked' => true,
            ];
        }

        $userAccess = $user->aksesProduks()
            ->where('id_produk', $product->id)
            ->first();

        $accessStatus = $userAccess?->status_akses ?? 'None';

        return [
            'access_status' => $accessStatus,
            'is_unlocked' => $accessStatus === 'Unlocked',
        ];
    }

    /**
     * Format daftar materi produk sambil menyembunyikan konten_url jika masih terkunci.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function formatMateris(Produk $product, bool $isUnlocked, bool $fallbackToMainVideo = false): array
    {
        $materis = $product->relationLoaded('materis')
            ? $product->materis->sortBy('urutan')->values()
            : $product->materis()->orderBy('urutan')->get();

        $formatted = $materis->map(function (ProdukMateri $materi) use ($isUnlocked): array {
            $canAccess = $isUnlocked || $materi->is_preview;

            return [
                'id' => $materi->id,
                'judul_modul' => $materi->judul_modul,
                'judul_materi' => $materi->judul_materi,
                'deskripsi' => $materi->deskripsi,
                'tipe' => $materi->tipe,
                'durasi' => $materi->durasi,
                'urutan' => $materi->urutan,
                'is_preview' => (bool) $materi->is_preview,
                'is_locked' => ! $canAccess,
                'konten_url' => $canAccess ? $materi->konten_url : null,
            ];
        })->values()->all();

        if ($fallbackToMainVideo && $formatted === [] && ! empty($product->file_url)) {
            $formatted[] = [
                'id' => 0,
                'judul_modul' => 'Materi Utama',
                'judul_materi' => $product->nama_produk,
                'deskripsi' => $product->deskripsi,
                'tipe' => 'video',
                'durasi' => 'Video',
                'urutan' => 1,
                'is_preview' => false,
                'is_locked' => ! $isUnlocked,
                'konten_url' => $isUnlocked ? $product->file_url : null,
                'is_virtual' => true,
            ];
        }

        return $formatted;
    }

    /**
     * Bentuk payload detail produk yang aman untuk API maupun props Inertia.
     *
     * @return array<string, mixed>
     */
    public static function formatDetail(Produk $product, ?User $user, string $mode = 'course'): array
    {
        $access = self::resolveAccess($user, $product);
        $isUnlocked = $access['is_unlocked'];
        $harga = (float) $product->harga;

        $hasPdf = ! empty($product->pdf_url) && Storage::disk('local')->exists($product->pdf_url);
        $fileExists = ! empty($product->file_url) && Storage::disk('local')->exists($product->file_url);
        $materis = self::formatMateris($product, $isUnlocked);

        $data = [
            'id' => $product->id,
            'id_kategori' => $product->id_kategori,
            'kategori' => $product->relationLoaded('kategori') && $product->kategori !== null ? [
                'id' => $product->kategori->id,
                'nama_kategori' => $product->kategori->nama_kategori,
            ] : null,
            'nama_produk' => $product->nama_produk,
            'level' => $product->level,
            'format' => $product->format,
            'deskripsi' => $product->deskripsi,
            'manfaat' => is_array($product->manfaat) ? array_values($product->manfaat) : [],
            'yang_didapatkan' => is_array($product->yang_didapatkan) ? array_values($product->yang_didapatkan) : [],
            'persyaratan' => $product->persyaratan,
            'harga' => $harga,
            'is_free' => $harga <= 0,
            'thumbnail_url' => $product->thumbnail_url,
            'access_status' => $access['access_status'],
            'is_unlocked' => $isUnlocked,
            'has_pdf' => $hasPdf,
            'pdf_download_url' => ($isUnlocked && $hasPdf) ? url("/api/products/{$product->id}/pdf") : null,
            'materis_count' => count($materis),
            'materis' => $materis,
        ];

        if ($mode === 'course') {
            $data['video_url'] = $isUnlocked ? $product->file_url : null;
        } elseif ($mode === 'project') {
            $data['is_file_ready'] = $fileExists;
            $data['download_url'] = ($isUnlocked && $fileExists) ? url("/api/projects/{$product->id}/download") : null;
        } else {
            $data['is_file_ready'] = $fileExists;
            $data['download_url'] = $isUnlocked ? url("/api/digital-products/{$product->id}/download") : null;
        }

        return $data;
    }
}

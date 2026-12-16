<?php

namespace App\Http\Controllers;

use App\Models\KategoriProduk;
use App\Models\Produk;
use App\Models\ProdukMateri;
use App\Support\LevelNormalizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AdminProductPageController extends Controller
{
    public function create(string $type = 'produk-digital'): Response
    {
        return Inertia::render('Admin/TambahProduk', [
            'type' => $this->normalizeType($type),
            'product' => null,
        ]);
    }

    public function edit(int|string $id, string $type = 'produk-digital'): Response
    {
        $normalizedType = $this->normalizeType($type);
        $produk = Produk::with('materis')->findOrFail((int) $id);

        return Inertia::render('Admin/TambahProduk', [
            'type' => $normalizedType,
            'product' => [
                'id' => $produk->id,
                'nama' => $produk->nama_produk,
                'tingkat' => $this->normalizeLevel($produk->level),
                'format' => $produk->format ?? '',
                'harga' => (string) ((int) $produk->harga),
                'deskripsi' => $produk->deskripsi ?? '',
                'manfaat' => is_array($produk->manfaat) ? array_values($produk->manfaat) : [],
                'yang_didapatkan' => is_array($produk->yang_didapatkan) ? array_values($produk->yang_didapatkan) : [],
                'persyaratan' => $produk->persyaratan ?? '',
                'thumbnail_url' => $produk->thumbnail_url ?? '',
                'file_url' => $produk->file_url ?? '',
                'pdf_url' => $produk->pdf_url ? route('admin.produk.pdf', ['type' => $normalizedType, 'id' => $produk->id]) : null,
                'materis' => $produk->materis->map(fn (ProdukMateri $m): array => [
                    'id' => $m->id,
                    'judul_modul' => $m->judul_modul ?? '',
                    'judul_materi' => $m->judul_materi ?? '',
                    'deskripsi' => $m->deskripsi ?? '',
                    'tipe' => $m->tipe ?? 'video',
                    'konten_url' => $m->konten_url ?? '',
                    'durasi' => $m->durasi ?? '',
                    'urutan' => (int) ($m->urutan ?? 1),
                    'is_preview' => (bool) $m->is_preview,
                ])->values()->all(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatePayload($request);
        $type = $validated['type'];
        $numericPrice = $this->parsePrice($validated['harga'] ?? null);
        $thumbnailUrl = $this->movePublicUpload($request->file('gambar_file'), 'uploads/products', $validated['nama'])
            ?? ($validated['thumbnail_url'] ?? null);
        $fileUrl = $type === 'kursus'
            ? ($validated['youtube_url'] ?? null)
            : ($this->storePrivateProductFile($request->file('produk_file'), $validated['nama']) ?? ($validated['file_url'] ?? null));
        $pdfUrl = $this->storePrivatePdfFile($request->file('pdf_file'), $validated['nama']);
        $level = $validated['tingkat'] ?: 'Pemula';

        $categoryName = $this->resolveCategoryName($type);
        $category = KategoriProduk::firstOrCreate(['nama_kategori' => $categoryName]);

        DB::transaction(function () use ($validated, $type, $category, $level, $numericPrice, $fileUrl, $thumbnailUrl, $pdfUrl): void {
            $produk = Produk::create([
                'id_kategori' => $category->id,
                'nama_produk' => $validated['nama'],
                'level' => $level,
                'format' => ($validated['format'] ?? null) ?: $this->defaultFormatForType($type),
                'deskripsi' => $validated['deskripsi'] ?? '',
                'manfaat' => $validated['manfaat'],
                'yang_didapatkan' => $validated['yang_didapatkan'],
                'persyaratan' => $validated['persyaratan'] ?? null,
                'harga' => $numericPrice,
                'file_url' => $fileUrl,
                'thumbnail_url' => $thumbnailUrl,
                'pdf_url' => $pdfUrl,
            ]);

            $this->syncMateris($produk, $validated['materis']);
        });

        return redirect()->route($this->redirectRouteForType($type))
            ->with('success', "{$this->labelForType($type)} \"{$validated['nama']}\" berhasil ditambahkan!");
    }

    public function update(Request $request, int|string $id): RedirectResponse
    {
        $validated = $this->validatePayload($request);
        $type = $validated['type'];
        $numericPrice = $this->parsePrice($validated['harga'] ?? null);

        $produk = Produk::findOrFail((int) $id);
        $thumbnailUrl = $this->resolveUpdatedThumbnail($request, $validated, $produk->thumbnail_url);
        $fileUrl = $this->resolveUpdatedMainFile($request, $validated, $type, $produk->file_url);
        $pdfUrl = $this->resolveUpdatedPdf($request, $produk->pdf_url, $validated['nama']);

        DB::transaction(function () use ($produk, $validated, $numericPrice, $fileUrl, $thumbnailUrl, $pdfUrl): void {
            $produk->update([
                'nama_produk' => $validated['nama'],
                'level' => ($validated['tingkat'] ?? null) ?: $this->normalizeLevel($produk->level),
                'format' => ($validated['format'] ?? null) ?: $produk->format,
                'deskripsi' => $validated['deskripsi'] ?? '',
                'manfaat' => $validated['manfaat'],
                'yang_didapatkan' => $validated['yang_didapatkan'],
                'persyaratan' => $validated['persyaratan'] ?? null,
                'harga' => $numericPrice,
                'file_url' => $fileUrl,
                'thumbnail_url' => $thumbnailUrl,
                'pdf_url' => $pdfUrl,
            ]);

            $this->syncMateris($produk, $validated['materis']);
        });

        return redirect()->route($this->redirectRouteForType($type))
            ->with('success', "{$this->labelForType($type)} \"{$validated['nama']}\" berhasil diperbarui!");
    }

    /**
     * Unduh/pratinjau lampiran PDF privat dari storage lokal (khusus Admin).
     */
    public function downloadPdf(string $type, int|string $id): BinaryFileResponse
    {
        $this->normalizeType($type);
        $produk = Produk::findOrFail((int) $id);
        $pdfPath = $produk->pdf_url;

        if (empty($pdfPath) || ! Storage::disk('local')->exists($pdfPath)) {
            abort(404, 'Lampiran PDF tidak ditemukan.');
        }

        $safeFilename = Str::slug($produk->nama_produk).'.pdf';

        return response()->download(Storage::disk('local')->path($pdfPath), $safeFilename);
    }

    private function resolveCategoryName(string $type): string
    {
        return match ($type) {
            'kursus' => 'Courses',
            'proyek' => 'Projects',
            default => 'Digital Products',
        };
    }

    private function defaultFormatForType(string $type): string
    {
        return match ($type) {
            'kursus' => 'Video + Project',
            'proyek' => 'Dokumentasi + Kode (ZIP)',
            default => 'PDF + Code (ZIP)',
        };
    }

    private function redirectRouteForType(string $type): string
    {
        return match ($type) {
            'kursus' => 'admin.kursus',
            'proyek' => 'admin.proyek',
            default => 'admin.produk-digital',
        };
    }

    private function labelForType(string $type): string
    {
        return match ($type) {
            'kursus' => 'Kursus',
            'proyek' => 'Proyek',
            default => 'Produk Digital',
        };
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function resolveUpdatedThumbnail(Request $request, array $validated, ?string $currentThumbnailUrl): ?string
    {
        $uploaded = $this->movePublicUpload($request->file('gambar_file'), 'uploads/products', $validated['nama']);
        if ($uploaded !== null) {
            return $uploaded;
        }

        if ($request->boolean('remove_thumbnail')) {
            return null;
        }

        if (array_key_exists('thumbnail_url', $validated)) {
            $candidate = trim((string) ($validated['thumbnail_url'] ?? ''));

            return $candidate !== '' ? $candidate : $currentThumbnailUrl;
        }

        return $currentThumbnailUrl;
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function resolveUpdatedMainFile(Request $request, array $validated, string $type, ?string $currentFileUrl): ?string
    {
        if ($type === 'kursus') {
            if (array_key_exists('youtube_url', $validated)) {
                return $validated['youtube_url'] ?: null;
            }

            return $currentFileUrl;
        }

        $uploadedFile = $this->storePrivateProductFile($request->file('produk_file'), $validated['nama']);
        if ($uploadedFile !== null) {
            $this->deleteLocalFileIfExists($currentFileUrl);

            return $uploadedFile;
        }

        if ($request->boolean('remove_produk_file')) {
            $this->deleteLocalFileIfExists($currentFileUrl);

            return null;
        }

        return $currentFileUrl;
    }

    private function resolveUpdatedPdf(Request $request, ?string $currentPdfUrl, string $baseName): ?string
    {
        $uploadedPdf = $this->storePrivatePdfFile($request->file('pdf_file'), $baseName);

        if ($uploadedPdf !== null) {
            $this->deleteLocalFileIfExists($currentPdfUrl);

            return $uploadedPdf;
        }

        if ($request->boolean('remove_pdf')) {
            $this->deleteLocalFileIfExists($currentPdfUrl);

            return null;
        }

        return $currentPdfUrl;
    }

    private function deleteLocalFileIfExists(?string $path): void
    {
        if (empty($path) || str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return;
        }

        if (Storage::disk('local')->exists($path)) {
            Storage::disk('local')->delete($path);
        }
    }

    /**
     * Sinkronisasi daftar materi produk (`produk_materis`) saat tambah/edit di dashboard admin.
     *
     * @param  array<int, array<string, mixed>>  $materis
     */
    private function syncMateris(Produk $produk, array $materis): void
    {
        $keptIds = [];

        foreach ($materis as $index => $item) {
            $materiId = isset($item['id']) && is_numeric($item['id']) ? (int) $item['id'] : null;
            $payload = [
                'id_produk' => $produk->id,
                'judul_modul' => $item['judul_modul'] ?: null,
                'judul_materi' => $item['judul_materi'],
                'deskripsi' => $item['deskripsi'] ?: null,
                'tipe' => $item['tipe'] ?: 'video',
                'konten_url' => $item['konten_url'] ?: null,
                'durasi' => $item['durasi'] ?: null,
                'urutan' => isset($item['urutan']) && is_numeric($item['urutan']) ? (int) $item['urutan'] : ($index + 1),
                'is_preview' => (bool) ($item['is_preview'] ?? false),
            ];

            if ($materiId !== null) {
                $existing = $produk->materis()->where('id', $materiId)->first();
                if ($existing !== null) {
                    $existing->update($payload);
                    $keptIds[] = $existing->id;

                    continue;
                }
            }

            $created = ProdukMateri::create($payload);
            $keptIds[] = $created->id;
        }

        $produk->materis()->whereNotIn('id', $keptIds)->delete();
    }

    private function normalizeLevel(?string $level): string
    {
        $normalized = LevelNormalizer::normalize($level);

        return in_array($normalized, LevelNormalizer::CANONICAL_LEVELS, true)
            ? $normalized
            : 'Pemula';
    }

    private function normalizeType(string $type): string
    {
        return in_array($type, ['kursus', 'produk-digital', 'proyek'], true)
            ? $type
            : 'produk-digital';
    }

    /**
     * @return array<int, string>
     */
    private function normalizeStringList(mixed $raw): array
    {
        if (is_string($raw)) {
            $decoded = json_decode($raw, true);
            $items = is_array($decoded) ? $decoded : preg_split('/\r\n|\r|\n/', $raw);
        } elseif (is_array($raw)) {
            $items = $raw;
        } else {
            return [];
        }

        return collect($items)
            ->map(fn ($item): string => trim((string) $item))
            ->filter(fn (string $item): bool => $item !== '')
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function normalizeMaterisInput(mixed $raw): array
    {
        if (is_string($raw)) {
            $decoded = json_decode($raw, true);
            $items = is_array($decoded) ? $decoded : [];
        } elseif (is_array($raw)) {
            $items = $raw;
        } else {
            return [];
        }

        $normalized = [];

        foreach ($items as $index => $item) {
            if (! is_array($item)) {
                continue;
            }

            $judulMateri = trim((string) ($item['judul_materi'] ?? ''));
            $kontenUrl = trim((string) ($item['konten_url'] ?? ''));
            $judulModul = trim((string) ($item['judul_modul'] ?? ''));
            $deskripsi = trim((string) ($item['deskripsi'] ?? ''));

            if ($judulMateri === '' && $kontenUrl === '' && $judulModul === '' && $deskripsi === '') {
                continue;
            }

            $normalized[] = [
                'id' => isset($item['id']) && is_numeric($item['id']) ? (int) $item['id'] : null,
                'judul_modul' => $judulModul,
                'judul_materi' => $judulMateri,
                'deskripsi' => $deskripsi,
                'tipe' => in_array(($item['tipe'] ?? 'video'), ['video', 'pdf', 'code', 'document'], true)
                    ? $item['tipe']
                    : 'video',
                'konten_url' => $kontenUrl,
                'durasi' => trim((string) ($item['durasi'] ?? '')),
                'urutan' => isset($item['urutan']) && is_numeric($item['urutan']) ? max(1, (int) $item['urutan']) : ($index + 1),
                'is_preview' => filter_var($item['is_preview'] ?? false, FILTER_VALIDATE_BOOLEAN),
            ];
        }

        return $normalized;
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePayload(Request $request): array
    {
        if ($request->filled('tingkat')) {
            $request->merge([
                'tingkat' => LevelNormalizer::normalize((string) $request->input('tingkat')),
            ]);
        }

        $request->merge([
            'manfaat' => $this->normalizeStringList($request->input('manfaat')),
            'yang_didapatkan' => $this->normalizeStringList($request->input('yang_didapatkan')),
            'materis' => $this->normalizeMaterisInput($request->input('materis')),
            'remove_pdf' => filter_var($request->input('remove_pdf', false), FILTER_VALIDATE_BOOLEAN),
            'remove_produk_file' => filter_var($request->input('remove_produk_file', false), FILTER_VALIDATE_BOOLEAN),
            'remove_thumbnail' => filter_var($request->input('remove_thumbnail', false), FILTER_VALIDATE_BOOLEAN),
        ]);

        return $request->validate([
            'type' => ['required', 'in:kursus,produk-digital,proyek'],
            'nama' => ['required', 'string', 'max:150'],
            'tingkat' => ['nullable', 'string', Rule::in(LevelNormalizer::CANONICAL_LEVELS)],
            'format' => ['nullable', 'string', 'max:100'],
            'harga' => ['nullable', 'string', 'max:50'],
            'deskripsi' => ['nullable', 'string'],
            'manfaat' => ['present', 'array'],
            'manfaat.*' => ['string', 'max:500'],
            'yang_didapatkan' => ['present', 'array'],
            'yang_didapatkan.*' => ['string', 'max:500'],
            'persyaratan' => ['nullable', 'string', 'max:2000'],
            'thumbnail_url' => ['nullable', 'string', 'max:500'],
            'file_url' => ['nullable', 'string', 'max:500'],
            'gambar_file' => ['nullable', 'image', 'max:5120'],
            'produk_file' => ['nullable', 'file', 'mimes:pdf,zip,rar,slx,doc,docx,csv,txt', 'max:51200'],
            'pdf_file' => ['nullable', 'file', 'mimes:pdf', 'max:51200'],
            'youtube_url' => ['nullable', 'url', 'max:500'],
            'remove_pdf' => ['nullable', 'boolean'],
            'remove_produk_file' => ['nullable', 'boolean'],
            'remove_thumbnail' => ['nullable', 'boolean'],
            'materis' => ['present', 'array'],
            'materis.*.id' => ['nullable', 'integer'],
            'materis.*.judul_modul' => ['nullable', 'string', 'max:150'],
            'materis.*.judul_materi' => ['required', 'string', 'max:150'],
            'materis.*.deskripsi' => ['nullable', 'string'],
            'materis.*.tipe' => ['nullable', 'string', 'in:video,pdf,code,document'],
            'materis.*.konten_url' => ['nullable', 'string', 'max:500'],
            'materis.*.durasi' => ['nullable', 'string', 'max:50'],
            'materis.*.urutan' => ['nullable', 'integer', 'min:1'],
            'materis.*.is_preview' => ['nullable', 'boolean'],
        ], [
            'nama.required' => 'Nama wajib diisi.',
            'tingkat.in' => 'Tingkatan harus berupa Pemula, Menengah, atau Lanjutan.',
            'gambar_file.image' => 'Thumbnail harus berupa file gambar.',
            'gambar_file.max' => 'Ukuran gambar maksimal 5 MB.',
            'produk_file.mimes' => 'Format file harus PDF, ZIP, RAR, SLX, DOC/DOCX, CSV, atau TXT.',
            'produk_file.max' => 'Ukuran file produk maksimal 50 MB.',
            'pdf_file.mimes' => 'Lampiran harus berupa file PDF.',
            'pdf_file.max' => 'Ukuran file PDF maksimal 50 MB.',
            'youtube_url.url' => 'Link YouTube harus berupa URL yang valid (contoh: https://www.youtube.com/watch?v=...).',
            'materis.*.judul_materi.required' => 'Judul materi wajib diisi untuk setiap baris kurikulum.',
        ]);
    }

    private function movePublicUpload(?UploadedFile $file, string $subDir, string $baseName): ?string
    {
        if ($file === null) {
            return null;
        }

        $uploadDir = public_path($subDir);
        if (! is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $fileName = Str::slug($baseName).'-'.time().'.'.$file->getClientOriginalExtension();
        $file->move($uploadDir, $fileName);

        return '/'.$subDir.'/'.$fileName;
    }

    private function storePrivateProductFile(?UploadedFile $file, string $baseName): ?string
    {
        if ($file === null) {
            return null;
        }

        $fileName = Str::slug($baseName).'-'.time().'.'.$file->getClientOriginalExtension();

        return Storage::disk('local')->putFileAs('digital-products', $file, $fileName);
    }

    private function storePrivatePdfFile(?UploadedFile $file, string $baseName): ?string
    {
        if ($file === null) {
            return null;
        }

        $fileName = Str::slug($baseName).'-'.time().'.pdf';

        return Storage::disk('local')->putFileAs('product-pdfs', $file, $fileName);
    }

    private function parsePrice(?string $raw): float
    {
        if ($raw === null || trim($raw) === '' || stripos($raw, 'belum') !== false) {
            return 0;
        }

        $cleaned = preg_replace('/[^0-9]/', '', $raw);

        return $cleaned !== '' ? (float) $cleaned : 0;
    }
}

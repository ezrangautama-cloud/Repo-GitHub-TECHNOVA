<?php

namespace App\Http\Controllers;

use App\Models\KategoriProduk;
use App\Models\Produk;
use App\Support\LevelNormalizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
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
        $produk = Produk::findOrFail((int) $id);

        return Inertia::render('Admin/TambahProduk', [
            'type' => $normalizedType,
            'product' => [
                'id' => $produk->id,
                'nama' => $produk->nama_produk,
                'tingkat' => $this->normalizeLevel($produk->level),
                'format' => $produk->format ?? '',
                'harga' => (string) ((int) $produk->harga),
                'deskripsi' => $produk->deskripsi ?? '',
                'thumbnail_url' => $produk->thumbnail_url,
                'file_url' => $produk->file_url,
                'pdf_url' => $produk->pdf_url ? route('admin.produk.pdf', ['type' => $normalizedType, 'id' => $produk->id]) : null,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatePayload($request);
        $type = $validated['type'];
        $numericPrice = $this->parsePrice($validated['harga'] ?? null);
        $thumbnailUrl = $this->movePublicUpload($request->file('gambar_file'), 'uploads/products', $validated['nama']);
        $fileUrl = $type === 'kursus'
            ? ($validated['youtube_url'] ?? null)
            : $this->storePrivateProductFile($request->file('produk_file'), $validated['nama']);
        $pdfUrl = $this->storePrivatePdfFile($request->file('pdf_file'), $validated['nama']);
        $level = $validated['tingkat'] ?: 'Pemula';

        $categoryName = $this->resolveCategoryName($type);
        $category = KategoriProduk::firstOrCreate(['nama_kategori' => $categoryName]);

        Produk::create([
            'id_kategori' => $category->id,
            'nama_produk' => $validated['nama'],
            'level' => $level,
            'format' => ($validated['format'] ?? null) ?: $this->defaultFormatForType($type),
            'deskripsi' => $validated['deskripsi'] ?? '',
            'harga' => $numericPrice,
            'file_url' => $fileUrl,
            'thumbnail_url' => $thumbnailUrl,
            'pdf_url' => $pdfUrl,
        ]);

        return redirect()->route($this->redirectRouteForType($type))
            ->with('success', "{$this->labelForType($type)} \"{$validated['nama']}\" berhasil ditambahkan!");
    }

    public function update(Request $request, int|string $id): RedirectResponse
    {
        $validated = $this->validatePayload($request);
        $type = $validated['type'];
        $numericPrice = $this->parsePrice($validated['harga'] ?? null);

        $produk = Produk::findOrFail((int) $id);
        $thumbnailUrl = $this->movePublicUpload($request->file('gambar_file'), 'uploads/products', $validated['nama'])
            ?? $produk->thumbnail_url;
        $fileUrl = $type === 'kursus'
            ? (array_key_exists('youtube_url', $validated) ? ($validated['youtube_url'] ?: null) : $produk->file_url)
            : ($this->storePrivateProductFile($request->file('produk_file'), $validated['nama']) ?? $produk->file_url);
        $pdfUrl = $this->resolveUpdatedPdf($request, $produk->pdf_url, $validated['nama']);

        $produk->update([
            'nama_produk' => $validated['nama'],
            'level' => ($validated['tingkat'] ?? null) ?: $this->normalizeLevel($produk->level),
            'format' => ($validated['format'] ?? null) ?: $produk->format,
            'deskripsi' => $validated['deskripsi'] ?? '',
            'harga' => $numericPrice,
            'file_url' => $fileUrl,
            'thumbnail_url' => $thumbnailUrl,
            'pdf_url' => $pdfUrl,
        ]);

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

    private function resolveUpdatedPdf(Request $request, ?string $currentPdfUrl, string $baseName): ?string
    {
        $uploadedPdf = $this->storePrivatePdfFile($request->file('pdf_file'), $baseName);

        if ($uploadedPdf !== null) {
            if (! empty($currentPdfUrl) && Storage::disk('local')->exists($currentPdfUrl)) {
                Storage::disk('local')->delete($currentPdfUrl);
            }

            return $uploadedPdf;
        }

        if ($request->boolean('remove_pdf')) {
            if (! empty($currentPdfUrl) && Storage::disk('local')->exists($currentPdfUrl)) {
                Storage::disk('local')->delete($currentPdfUrl);
            }

            return null;
        }

        return $currentPdfUrl;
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
     * @return array<string, mixed>
     */
    private function validatePayload(Request $request): array
    {
        if ($request->filled('tingkat')) {
            $request->merge([
                'tingkat' => LevelNormalizer::normalize((string) $request->input('tingkat')),
            ]);
        }

        return $request->validate([
            'type' => ['required', 'in:kursus,produk-digital,proyek'],
            'nama' => ['required', 'string', 'max:150'],
            'tingkat' => ['nullable', 'string', Rule::in(LevelNormalizer::CANONICAL_LEVELS)],
            'format' => ['nullable', 'string', 'max:100'],
            'harga' => ['nullable', 'string', 'max:50'],
            'deskripsi' => ['nullable', 'string'],
            'gambar_file' => ['nullable', 'image', 'max:5120'],
            'produk_file' => ['nullable', 'file', 'mimes:pdf,zip,rar,slx,doc,docx,csv,txt', 'max:51200'],
            'pdf_file' => ['nullable', 'file', 'mimes:pdf', 'max:51200'],
            'youtube_url' => ['nullable', 'url', 'max:500'],
            'remove_pdf' => ['nullable', 'boolean'],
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

        $digits = preg_replace('/[^0-9]/', '', $raw);

        return $digits !== '' ? (float) $digits : 0;
    }
}

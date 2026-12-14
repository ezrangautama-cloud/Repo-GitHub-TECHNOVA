<?php

namespace App\Http\Controllers;

use App\Models\KategoriProduk;
use App\Models\Portofolio;
use App\Models\Produk;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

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

        if ($normalizedType === 'proyek') {
            $portofolio = Portofolio::findOrFail((int) $id);

            return Inertia::render('Admin/TambahProduk', [
                'type' => $normalizedType,
                'product' => [
                    'id' => $portofolio->id,
                    'nama' => $portofolio->judul_proyek,
                    'tingkat' => $this->normalizeLevel($portofolio->level),
                    'format' => $portofolio->teknologi ?? '',
                    'harga' => (string) ((int) ($portofolio->harga ?? 0)),
                    'deskripsi' => $portofolio->deskripsi ?? '',
                    'thumbnail_url' => $portofolio->file_url,
                    'file_url' => $portofolio->project_file_url,
                    'pdf_url' => $portofolio->pdf_url,
                ],
            ]);
        }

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
                'pdf_url' => $produk->pdf_url,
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
        $pdfUrl = $this->movePublicUpload($request->file('pdf_file'), 'uploads/pdfs', $validated['nama']);

        if ($type === 'proyek') {
            Portofolio::create([
                'judul_proyek' => $validated['nama'],
                'kategori' => 'Projects',
                'level' => ($validated['tingkat'] ?? null) ?: 'Pemula',
                'harga' => $numericPrice,
                'deskripsi' => $validated['deskripsi'] ?? '',
                'file_url' => $thumbnailUrl,
                'pdf_url' => $pdfUrl,
                'project_file_url' => $fileUrl,
            ]);

            return redirect()->route('admin.proyek')
                ->with('success', "Proyek \"{$validated['nama']}\" berhasil ditambahkan!");
        }

        $categoryName = $type === 'kursus' ? 'Courses' : 'Digital Products';
        $category = KategoriProduk::firstOrCreate(['nama_kategori' => $categoryName]);

        Produk::create([
            'id_kategori' => $category->id,
            'nama_produk' => $validated['nama'],
            'level' => ($validated['tingkat'] ?? null) ?: 'Pemula',
            'format' => ($validated['format'] ?? null) ?: ($type === 'kursus' ? 'Video + Project' : 'PDF + Code (ZIP)'),
            'deskripsi' => $validated['deskripsi'] ?? '',
            'harga' => $numericPrice,
            'file_url' => $fileUrl,
            'thumbnail_url' => $thumbnailUrl,
            'pdf_url' => $pdfUrl,
        ]);

        $redirectRoute = $type === 'kursus' ? 'admin.kursus' : 'admin.produk-digital';
        $label = $type === 'kursus' ? 'Kursus' : 'Produk Digital';

        return redirect()->route($redirectRoute)
            ->with('success', "{$label} \"{$validated['nama']}\" berhasil ditambahkan!");
    }

    public function update(Request $request, int|string $id): RedirectResponse
    {
        $validated = $this->validatePayload($request);
        $type = $validated['type'];
        $numericPrice = $this->parsePrice($validated['harga'] ?? null);

        if ($type === 'proyek') {
            $portofolio = Portofolio::findOrFail((int) $id);
            $thumbnailUrl = $this->movePublicUpload($request->file('gambar_file'), 'uploads/products', $validated['nama'])
                ?? $portofolio->file_url;
            $projectFileUrl = $this->storePrivateProductFile($request->file('produk_file'), $validated['nama'])
                ?? $portofolio->project_file_url;
            $pdfUrl = $this->resolveUpdatedPdf($request, $portofolio->pdf_url, $validated['nama']);

            $portofolio->update([
                'judul_proyek' => $validated['nama'],
                'level' => ($validated['tingkat'] ?? null) ?: $portofolio->level,
                'harga' => $numericPrice,
                'deskripsi' => $validated['deskripsi'] ?? '',
                'file_url' => $thumbnailUrl,
                'pdf_url' => $pdfUrl,
                'project_file_url' => $projectFileUrl,
            ]);

            return redirect()->route('admin.proyek')
                ->with('success', "Proyek \"{$validated['nama']}\" berhasil diperbarui!");
        }

        $produk = Produk::findOrFail((int) $id);
        $thumbnailUrl = $this->movePublicUpload($request->file('gambar_file'), 'uploads/products', $validated['nama'])
            ?? $produk->thumbnail_url;
        $fileUrl = $type === 'kursus'
            ? (array_key_exists('youtube_url', $validated) ? ($validated['youtube_url'] ?: null) : $produk->file_url)
            : ($this->storePrivateProductFile($request->file('produk_file'), $validated['nama']) ?? $produk->file_url);
        $pdfUrl = $this->resolveUpdatedPdf($request, $produk->pdf_url, $validated['nama']);

        $produk->update([
            'nama_produk' => $validated['nama'],
            'level' => ($validated['tingkat'] ?? null) ?: $produk->level,
            'format' => ($validated['format'] ?? null) ?: $produk->format,
            'deskripsi' => $validated['deskripsi'] ?? '',
            'harga' => $numericPrice,
            'file_url' => $fileUrl,
            'thumbnail_url' => $thumbnailUrl,
            'pdf_url' => $pdfUrl,
        ]);

        $redirectRoute = $type === 'kursus' ? 'admin.kursus' : 'admin.produk-digital';
        $label = $type === 'kursus' ? 'Kursus' : 'Produk Digital';

        return redirect()->route($redirectRoute)
            ->with('success', "{$label} \"{$validated['nama']}\" berhasil diperbarui!");
    }

    private function resolveUpdatedPdf(Request $request, ?string $currentPdfUrl, string $baseName): ?string
    {
        $pdfUrl = $request->boolean('remove_pdf') ? null : $currentPdfUrl;
        $uploadedPdf = $this->movePublicUpload($request->file('pdf_file'), 'uploads/pdfs', $baseName);

        return $uploadedPdf ?? $pdfUrl;
    }

    private function normalizeLevel(?string $level): string
    {
        $val = strtoupper(trim((string) $level));
        if ($val === '' || str_contains($val, 'BEGINNER') || str_contains($val, 'PEMULA')) {
            return 'Pemula';
        }
        if (str_contains($val, 'INTERMEDIATE') || str_contains($val, 'MENENGAH')) {
            return 'Menengah';
        }
        if (str_contains($val, 'ADVANCED') || str_contains($val, 'LANJUT')) {
            return 'Lanjut';
        }

        return 'Pemula';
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
        return $request->validate([
            'type' => ['required', 'in:kursus,produk-digital,proyek'],
            'nama' => ['required', 'string', 'max:150'],
            'tingkat' => ['nullable', 'string', 'max:100'],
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

    private function parsePrice(?string $raw): float
    {
        if ($raw === null || trim($raw) === '' || stripos($raw, 'belum') !== false) {
            return 0;
        }

        $digits = preg_replace('/[^0-9]/', '', $raw);

        return $digits !== '' ? (float) $digits : 0;
    }
}

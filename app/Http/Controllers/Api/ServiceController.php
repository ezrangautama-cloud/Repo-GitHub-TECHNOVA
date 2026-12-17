<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PesanLead;
use App\Models\Produk;
use App\Notifications\KonsultasiBaruNotification;
use App\Services\WhatsAppService;
use App\Support\LevelNormalizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function __construct(
        private readonly WhatsAppService $whatsAppService
    ) {}

    /**
     * Tampilkan daftar layanan atau produk berdasarkan kategori.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Produk::with('kategori');

        // Filter by category
        if ($request->filled('category')) {
            $cat = (string) $request->input('category');
            if (strtolower($cat) === 'services') {
                $query->whereHas('kategori', function ($q) {
                    $q->whereNotIn('nama_kategori', ['Digital Products', 'Courses', 'Projects']);
                });
            } else {
                $query->whereHas('kategori', function ($q) use ($cat) {
                    $q->where('nama_kategori', 'like', "%{$cat}%");
                });
            }
        } else {
            // Default: tampilkan hanya layanan (bukan Kursus, Produk Digital, atau Projects)
            $query->whereHas('kategori', function ($q) {
                $q->whereNotIn('nama_kategori', ['Digital Products', 'Courses', 'Projects']);
            });
        }

        // Search query
        if ($request->filled('q')) {
            $searchTerm = (string) $request->input('q');
            $query->where(function ($q) use ($searchTerm) {
                $q->where('nama_produk', 'like', "%{$searchTerm}%")
                    ->orWhere('deskripsi', 'like', "%{$searchTerm}%");
            });
        }

        // Filter by level
        if ($request->filled('level')) {
            LevelNormalizer::applyFilter($query, (string) $request->input('level'));
        }

        $services = $query->latest()->get()->each(fn (Produk $s) => $s->makeHidden('file_url'));

        return response()->json([
            'message' => 'Services retrieved successfully',
            'data' => $services,
        ]);
    }

    /**
     * Tampilkan daftar kursus.
     */
    public function courses(Request $request): JsonResponse
    {
        $query = Produk::with('kategori')
            ->whereHas('kategori', function ($q) {
                $q->where('nama_kategori', 'Courses');
            });

        if ($request->filled('q')) {
            $searchTerm = (string) $request->input('q');
            $query->where(function ($q) use ($searchTerm) {
                $q->where('nama_produk', 'like', "%{$searchTerm}%")
                    ->orWhere('deskripsi', 'like', "%{$searchTerm}%");
            });
        }

        if ($request->filled('level')) {
            $query->where('level', 'like', '%'.$request->input('level').'%');
        }

        $courses = $query->latest()->get();

        return response()->json([
            'message' => 'Courses retrieved successfully',
            'data' => $courses,
        ]);
    }

    /**
     * Tampilkan detail layanan atau kursus.
     */
    public function show(int|string $id): JsonResponse
    {
        $service = Produk::with('kategori')
            ->where('id', $id)
            ->whereHas('kategori', function ($query): void {
                $query->whereNotIn('nama_kategori', ['Courses', 'Digital Products', 'Projects']);
            })
            ->first();

        if ($service === null) {
            return response()->json(['message' => 'Service not found'], 404);
        }

        $service->makeHidden('file_url');

        return response()->json([
            'message' => 'Service detail retrieved successfully',
            'data' => $service,
        ]);
    }

    /**
     * Simpan pengajuan permintaan layanan baru dan kirim notifikasi ke Admin.
     */
    public function requestService(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tipe' => 'required|string|max:255',
            'deskripsi' => 'required|string',
            'nama' => 'nullable|string|max:100',
            'email' => 'nullable|email|max:255',
            'whatsapp' => 'nullable|string|max:50',
        ]);

        $user = $request->user('sanctum') ?? $request->user();
        $nama = trim((string) ($validated['nama'] ?? '')) !== ''
            ? trim((string) $validated['nama'])
            : ($user?->name ?? 'Pengunjung Website');
        $email = ! empty($validated['email']) ? (string) $validated['email'] : $user?->email;
        $rawWa = $validated['whatsapp'] ?? $user?->no_whatsapp;
        $normalizedWa = ! empty($rawWa) ? $this->whatsAppService->normalizePhoneNumber((string) $rawWa) : null;

        $lead = PesanLead::create([
            'kode_permintaan' => PesanLead::generateKodePermintaan(),
            'id_user' => $user?->id,
            'nama_pengirim' => $nama,
            'email' => $email,
            'no_whatsapp' => $normalizedWa,
            'pesan' => (string) $validated['deskripsi'],
            'status_lead' => 'New',
            'tipe_konsultasi' => 'service',
            'data_tambahan' => [
                'service_name' => (string) $validated['tipe'],
                'jenis_pertanyaan' => (string) $validated['tipe'],
            ],
            'tanggal_pesan' => now(),
        ]);

        KonsultasiBaruNotification::notifyAdmins($lead);

        $formattedMessage = $this->whatsAppService->generateFormattedMessage(
            tipeKonsultasi: 'service',
            nama: $nama,
            pesan: (string) $validated['deskripsi'],
            dataTambahan: [
                'service_name' => (string) $validated['tipe'],
                'jenis_pertanyaan' => (string) $validated['tipe'],
            ]
        );
        $whatsAppUrl = $this->whatsAppService->buildWhatsAppUrl($formattedMessage);

        return response()->json([
            'message' => 'Permintaan layanan berhasil diajukan.',
            'data' => [
                'id' => $lead->kode_permintaan,
                'lead_id' => $lead->id,
                'kode_permintaan' => $lead->kode_permintaan,
                'tipe' => $validated['tipe'],
                'deskripsi' => $validated['deskripsi'],
                'email' => $lead->email,
                'whatsapp' => $lead->no_whatsapp,
                'status' => 'Menunggu balasan',
                'formatted_message' => $formattedMessage,
                'whatsapp_url' => $whatsAppUrl,
                'created_at' => $lead->created_at?->toIso8601String(),
            ],
        ], 201);
    }
}

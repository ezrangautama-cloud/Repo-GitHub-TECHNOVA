<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\PesanLead;
use App\Notifications\BalasanKonsultasiNotification;
use App\Services\WhatsAppService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeadManagementController extends Controller
{
    public function __construct(
        private readonly WhatsAppService $whatsAppService
    ) {}

    /**
     * Tambah prospek / catatan konsultasi secara manual oleh Admin.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_pengirim' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required_without:no_whatsapp', 'nullable', 'email', 'max:150'],
            'no_whatsapp' => ['required_without:email', 'nullable', 'string', 'min:8', 'max:20'],
            'pesan' => ['required', 'string', 'min:3', 'max:2500'],
            'status_lead' => ['nullable', 'string', 'in:New,Follow Up,Closed'],
            'tipe_konsultasi' => ['nullable', 'string', 'in:general,service,calculator_electrical,calculator_solar'],
            'data_tambahan' => ['nullable', 'array'],
        ], [
            'nama_pengirim.required' => 'Nama prospek wajib diisi.',
            'email.required_without' => 'Email atau nomor WhatsApp wajib diisi.',
            'no_whatsapp.required_without' => 'Nomor WhatsApp atau email wajib diisi.',
            'pesan.required' => 'Catatan prospek wajib diisi.',
        ]);

        $rawWa = $validated['no_whatsapp'] ?? null;
        $normalizedWa = ! empty($rawWa) ? $this->whatsAppService->normalizePhoneNumber((string) $rawWa) : null;

        $lead = PesanLead::create([
            'kode_permintaan' => PesanLead::generateKodePermintaan(),
            'nama_pengirim' => $validated['nama_pengirim'],
            'email' => $validated['email'] ?? null,
            'no_whatsapp' => $normalizedWa,
            'pesan' => $validated['pesan'],
            'status_lead' => $validated['status_lead'] ?? 'New',
            'tipe_konsultasi' => $validated['tipe_konsultasi'] ?? 'general',
            'data_tambahan' => $validated['data_tambahan'] ?? null,
            'tanggal_pesan' => now(),
        ]);

        $lead->load(['user:id,name,email', 'responder:id,name,email']);

        return response()->json([
            'message' => 'Data prospek berhasil disimpan.',
            'data' => $lead,
        ], 201);
    }

    /**
     * Tampilkan daftar consultation leads dengan paginasi dan filter opsional.
     */
    public function index(Request $request): JsonResponse
    {
        $query = PesanLead::with(['user:id,name,email', 'responder:id,name,email']);

        if ($request->filled('status_lead')) {
            $query->where('status_lead', (string) $request->input('status_lead'));
        }

        if ($request->filled('tipe_konsultasi')) {
            $query->where('tipe_konsultasi', (string) $request->input('tipe_konsultasi'));
        }

        if ($request->filled('q')) {
            $searchTerm = (string) $request->input('q');
            $query->where(function ($q) use ($searchTerm): void {
                $q->where('kode_permintaan', 'like', "%{$searchTerm}%")
                    ->orWhere('nama_pengirim', 'like', "%{$searchTerm}%")
                    ->orWhere('email', 'like', "%{$searchTerm}%")
                    ->orWhere('no_whatsapp', 'like', "%{$searchTerm}%")
                    ->orWhere('pesan', 'like', "%{$searchTerm}%");
            });
        }

        $leads = $query->latest()->paginate($request->integer('per_page', 15));

        return response()->json([
            'message' => 'Daftar pesan lead berhasil diambil.',
            'data' => $leads,
        ]);
    }

    /**
     * Tampilkan detail pesan lead yang ditentukan.
     */
    public function show(int|string $id): JsonResponse
    {
        $lead = PesanLead::with(['user:id,name,email,no_whatsapp', 'responder:id,name,email'])->find($id);

        if ($lead === null) {
            return response()->json([
                'message' => 'Pesan lead tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail pesan lead berhasil diambil.',
            'data' => $lead,
        ]);
    }

    /**
     * Update follow-up status dari consultation lead.
     */
    public function updateStatus(Request $request, int|string $id): JsonResponse
    {
        $lead = PesanLead::find($id);

        if ($lead === null) {
            return response()->json([
                'message' => 'Pesan lead tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            'status_lead' => ['required', 'string', 'in:New,Follow Up,Closed'],
        ], [
            'status_lead.required' => 'Status lead wajib diisi.',
            'status_lead.in' => 'Status lead harus berupa New, Follow Up, atau Closed.',
        ]);

        $lead->update([
            'status_lead' => $validated['status_lead'],
        ]);

        return response()->json([
            'message' => 'Status lead berhasil diperbarui.',
            'data' => $lead,
        ]);
    }

    /**
     * Simpan balasan admin terhadap pesan lead/permintaan layanan dari user.
     */
    public function respond(Request $request, int|string $id): JsonResponse
    {
        $lead = PesanLead::find($id);

        if ($lead === null) {
            return response()->json([
                'message' => 'Pesan lead tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            'admin_response' => ['required', 'string', 'min:2', 'max:5000'],
            'status_lead' => ['nullable', 'string', 'in:Follow Up,Closed'],
        ], [
            'admin_response.required' => 'Isi balasan admin wajib diisi.',
            'admin_response.min' => 'Isi balasan minimal 2 karakter.',
            'status_lead.in' => 'Status lead harus berupa Follow Up atau Closed.',
        ]);

        $admin = $request->user('sanctum') ?? $request->user();

        $lead->update([
            'admin_response' => $validated['admin_response'],
            'responded_by' => $admin?->id,
            'responded_at' => now(),
            'status_lead' => $validated['status_lead'] ?? 'Closed',
        ]);

        $lead->load(['user:id,name,email,no_whatsapp', 'responder:id,name,email']);

        BalasanKonsultasiNotification::notifySender($lead);

        return response()->json([
            'message' => 'Balasan admin berhasil disimpan.',
            'data' => $lead,
        ]);
    }

    /**
     * Menghapus consultation lead yang ditentukan.
     */
    public function destroy(int|string $id): JsonResponse
    {
        $lead = PesanLead::find($id);

        if ($lead === null) {
            return response()->json([
                'message' => 'Pesan lead tidak ditemukan.',
            ], 404);
        }

        $lead->delete();

        return response()->json([
            'message' => 'Pesan lead berhasil dihapus.',
        ]);
    }
}

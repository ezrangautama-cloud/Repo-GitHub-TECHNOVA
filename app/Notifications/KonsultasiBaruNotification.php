<?php

namespace App\Notifications;

use App\Models\PesanLead;
use App\Models\User;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification as NotificationFacade;

class KonsultasiBaruNotification extends Notification
{
    /**
     * Buat instance notifikasi konsultasi baru untuk Admin.
     */
    public function __construct(
        public readonly PesanLead $lead
    ) {}

    /**
     * Dispatch notification synchronously to all registered Admin accounts.
     */
    public static function notifyAdmins(PesanLead $lead): void
    {
        try {
            $admins = User::where('role', 'Admin')->get();

            if ($admins->isNotEmpty()) {
                NotificationFacade::send($admins, new self($lead));
            }
        } catch (\Throwable $e) {
            Log::warning('Gagal mengirim notifikasi email konsultasi baru ke Admin', [
                'lead_id' => $lead->id,
                'kode_permintaan' => $lead->kode_permintaan,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Build the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $kode = $this->lead->kode_permintaan ?? ('REQ-'.$this->lead->id);
        $topik = $this->lead->data_tambahan['service_name']
            ?? $this->lead->data_tambahan['jenis_pertanyaan']
            ?? $this->lead->tipe_konsultasi
            ?? 'Konsultasi Umum';

        $mail = (new MailMessage)
            ->subject("[TECHNOVA] Permintaan Konsultasi Baru ({$kode}) - {$this->lead->nama_pengirim}")
            ->greeting('Halo Admin TECHNOVA,')
            ->line('Ada pesan konsultasi / permintaan layanan baru yang masuk melalui website TECHNOVA.')
            ->line("Kode Permintaan: {$kode}")
            ->line("Nama Pengirim: {$this->lead->nama_pengirim}")
            ->line('Email: '.($this->lead->email ?: '-'))
            ->line('WhatsApp: '.($this->lead->no_whatsapp ?: '-'))
            ->line("Topik / Layanan: {$topik}")
            ->line("Pesan: {$this->lead->pesan}");

        return $mail
            ->action('Kelola Konsultasi di Panel Admin', url('/admin/konsultasi'))
            ->line('Segera tindak lanjuti permintaan ini melalui Panel Admin atau WhatsApp.');
    }

    /**
     * Get the array representation of the notification for database storage.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'lead_id' => $this->lead->id,
            'kode_permintaan' => $this->lead->kode_permintaan,
            'nama_pengirim' => $this->lead->nama_pengirim,
            'email' => $this->lead->email,
            'no_whatsapp' => $this->lead->no_whatsapp,
            'tipe_konsultasi' => $this->lead->tipe_konsultasi,
            'pesan' => $this->lead->pesan,
        ];
    }
}

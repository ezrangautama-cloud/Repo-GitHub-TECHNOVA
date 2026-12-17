<?php

namespace App\Notifications;

use App\Models\PesanLead;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification as NotificationFacade;

class BalasanKonsultasiNotification extends Notification
{
    /**
     * Buat instance notifikasi balasan konsultasi untuk pengirim.
     */
    public function __construct(
        public readonly PesanLead $lead
    ) {}

    /**
     * Kirim notifikasi email balasan secara aman ke alamat email pengirim.
     */
    public static function notifySender(PesanLead $lead): void
    {
        if (empty($lead->email)) {
            return;
        }

        try {
            NotificationFacade::route('mail', $lead->email)->notify(new self($lead));
        } catch (\Throwable $e) {
            Log::warning('Gagal mengirim email balasan konsultasi ke pengirim', [
                'lead_id' => $lead->id,
                'kode_permintaan' => $lead->kode_permintaan,
                'email' => $lead->email,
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
        return ['mail'];
    }

    /**
     * Build the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $kode = $this->lead->kode_permintaan ?? ('REQ-'.$this->lead->id);
        $topik = $this->lead->data_tambahan['jenis_pertanyaan']
            ?? $this->lead->data_tambahan['service_name']
            ?? $this->lead->tipe_konsultasi
            ?? 'Konsultasi TECHNOVA';

        return (new MailMessage)
            ->subject("[TECHNOVA] Balasan Konsultasi ({$kode}) - {$topik}")
            ->greeting("Halo {$this->lead->nama_pengirim},")
            ->line("Tim TECHNOVA telah menanggapi pesan konsultasi Anda dengan kode permintaan {$kode}.")
            ->line("Topik: {$topik}")
            ->line("Pesan Anda: {$this->lead->pesan}")
            ->line('Tanggapan Admin:')
            ->line((string) $this->lead->admin_response)
            ->action('Lihat Status di Portal Akun', url('/layanan-saya'))
            ->line('Jika ada pertanyaan lanjutan, Anda dapat membalas melalui halaman Kontak atau WhatsApp resmi TECHNOVA.');
    }
}

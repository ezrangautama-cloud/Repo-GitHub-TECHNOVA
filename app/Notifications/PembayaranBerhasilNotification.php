<?php

namespace App\Notifications;

use App\Mail\PembayaranBerhasilMail;
use App\Models\Transaksi;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PembayaranBerhasilNotification extends Notification
{
    use Queueable;

    public function __construct(public Transaksi $transaksi)
    {
    }

    /**
     * Kirim notifikasi melalui email dan simpan ke database.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Bangun email bukti pembayaran berhasil.
     */
    public function toMail(object $notifiable): PembayaranBerhasilMail
    {
        return (new PembayaranBerhasilMail($this->transaksi))
            ->to($notifiable->email);
    }

    /**
     * Simpan ringkasan notifikasi ke tabel notifications.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'order_id' => $this->transaksi->order_id,
            'total_harga' => (float) $this->transaksi->total_harga,
            'metode_pembayaran' => $this->transaksi->metode_pembayaran,
            'pesan' => 'Pembayaran untuk pesanan #' . $this->transaksi->order_id . ' telah berhasil dikonfirmasi.',
        ];
    }
}

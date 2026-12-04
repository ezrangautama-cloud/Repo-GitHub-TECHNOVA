<?php

namespace App\Mail;

use App\Models\Transaksi;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PembayaranBerhasilMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Transaksi $transaksi)
    {
        $this->transaksi->loadMissing(['user', 'detailTransaksis.produk']);
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Pembayaran Berhasil #' . $this->transaksi->order_id . ' - TECHNOVA',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.pembayaran_berhasil',
            with: [
                'transaksi' => $this->transaksi,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}

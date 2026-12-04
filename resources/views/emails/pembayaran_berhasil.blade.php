<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Pembayaran Berhasil - TECHNOVA</title>
</head>
<body style="font-family: Arial, sans-serif; color: #0A1D33; background-color: #F4F8FC; padding: 24px;">
    <div style="max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 14px; border: 1px solid #CFE0EE; padding: 32px;">
        <h2 style="color: #061426; margin-top: 0;">Pembayaran Berhasil!</h2>
        <p>Halo <b>{{ $transaksi->user?->name ?? 'Peserta TECHNOVA' }}</b>,</p>
        <p>Terima kasih telah menyelesaikan pembayaran di <b>TECHNOVA</b>. Akses materi Anda kini sudah aktif dan siap digunakan.</p>

        <div style="background: #F4F8FC; border: 1px solid #CFE0EE; border-radius: 10px; padding: 16px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0;"><b>Order ID:</b> {{ $transaksi->order_id }}</p>
            <p style="margin: 0 0 8px 0;"><b>Metode Pembayaran:</b> {{ strtoupper($transaksi->metode_pembayaran ?? 'MIDTRANS') }}</p>
            <p style="margin: 0;"><b>Total Dibayar:</b> Rp{{ number_format((float) $transaksi->total_harga, 0, ',', '.') }}</p>
        </div>

        @if($transaksi->detailTransaksis->isNotEmpty())
            <p style="font-weight: bold; margin-bottom: 8px;">Item yang Dibeli:</p>
            <ul style="padding-left: 18px; margin-top: 0;">
                @foreach($transaksi->detailTransaksis as $detail)
                    <li style="margin-bottom: 4px;">
                        {{ $detail->produk?->nama_produk ?? ('Produk #' . $detail->id_produk) }}
                        (Rp{{ number_format((float) $detail->harga_satuan, 0, ',', '.') }})
                    </li>
                @endforeach
            </ul>
        @endif

        <div style="margin: 28px 0;">
            <a href="{{ url('/kursus-saya') }}"
               style="background: #00F0FF; color: #061426; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
                Buka Kursus Saya
            </a>
        </div>

        <p style="font-size: 12px; color: #5A6B7F; margin-top: 24px; border-top: 1px solid #EEF2F6; padding-top: 16px;">
            Email ini dikirim otomatis oleh sistem pembayaran TECHNOVA.<br>
            Butuh bantuan? Hubungi hello@technova.id.
        </p>
    </div>
</body>
</html>

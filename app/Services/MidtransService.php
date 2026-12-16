<?php

namespace App\Services;

use App\Models\AksesProduk;
use App\Models\DetailTransaksi;
use App\Models\Transaksi;
use App\Notifications\PembayaranBerhasilNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;

class MidtransService
{
    /**
     * Dapatkan server key dari konfigurasi.
     */
    public function getServerKey(): string
    {
        return (string) config('midtrans.server_key', '');
    }

    /**
     * Dapatkan URL endpoint Snap API.
     */
    public function getSnapUrl(): string
    {
        return (string) config(
            'midtrans.snap_url',
            config('midtrans.is_production', false)
                ? 'https://app.midtrans.com/snap/v1/transactions'
                : 'https://app.sandbox.midtrans.com/snap/v1/transactions'
        );
    }

    /**
     * Dapatkan URL endpoint API status transaksi (Core API).
     */
    public function getApiBaseUrl(): string
    {
        return (string) config(
            'midtrans.api_url',
            config('midtrans.is_production', false)
                ? 'https://api.midtrans.com'
                : 'https://api.sandbox.midtrans.com'
        );
    }

    /**
     * Buat Snap Transaction token untuk model Transaksi yang diberikan.
     *
     * @return array{token: string, redirect_url: string}
     *
     * @throws RuntimeException
     */
    public function createSnapTransaction(Transaksi $transaksi, ?string $preferredMethod = null): array
    {
        $serverKey = $this->getServerKey();

        if (empty($serverKey)) {
            Log::warning('Midtrans server key is empty. Snap transaction cannot be initialized properly.');
        }

        $transaksi->loadMissing(['user', 'detailTransaksis.produk']);

        $itemDetails = $transaksi->detailTransaksis->map(function (DetailTransaksi $detail): array {
            $productName = $detail->produk?->nama_produk ?? 'Produk #'.$detail->id_produk;

            return [
                'id' => (string) $detail->id_produk,
                'price' => (int) round((float) $detail->harga_satuan),
                'quantity' => 1,
                'name' => Str::limit($productName, 45),
            ];
        })->values()->all();

        $grossAmount = (int) round((float) $transaksi->total_harga);

        $customerDetails = [
            'first_name' => $transaksi->user?->name ?? 'Customer',
            'email' => $transaksi->user?->email ?? '',
            'phone' => $transaksi->user?->no_whatsapp ?? '',
        ];

        $finishParams = ['order_id' => $transaksi->order_id];
        $firstProductId = $transaksi->detailTransaksis->first()?->id_produk;
        if ($firstProductId !== null) {
            $finishParams['product_id'] = $firstProductId;
        }

        $payload = [
            'transaction_details' => [
                'order_id' => $transaksi->order_id,
                'gross_amount' => $grossAmount,
            ],
            'item_details' => $itemDetails,
            'customer_details' => $customerDetails,
            'callbacks' => [
                'finish' => url('/checkout/sukses?'.http_build_query($finishParams)),
            ],
        ];

        if ($preferredMethod === 'qris') {
            $payload['enabled_payments'] = ['other_qris', 'gopay', 'shopeepay'];
        } elseif ($preferredMethod === 'bank_transfer') {
            $payload['enabled_payments'] = ['bca_va', 'bni_va', 'bri_va', 'permata_va', 'echannel', 'cimb_va'];
        }

        $response = Http::withHeaders([
            'Authorization' => 'Basic '.base64_encode($serverKey.':'),
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
        ])
            ->connectTimeout(5)
            ->timeout(15)
            ->post($this->getSnapUrl(), $payload);

        if ($response->failed()) {
            Log::error('Gagal membuat transaksi Midtrans Snap', [
                'order_id' => $transaksi->order_id,
                'status' => $response->status(),
                'response' => $response->body(),
            ]);

            throw new RuntimeException('Midtrans Snap error: '.$response->body(), $response->status());
        }

        $result = $response->json();
        $token = (string) ($result['token'] ?? '');
        $redirectUrl = (string) ($result['redirect_url'] ?? '');

        $transaksi->update([
            'snap_token' => $token,
            'snap_redirect_url' => $redirectUrl,
        ]);

        return [
            'token' => $token,
            'redirect_url' => $redirectUrl,
        ];
    }

    /**
     * Verifikasi signature key webhook Midtrans (SHA-512).
     */
    public function verifySignature(string $orderId, string $statusCode, string $grossAmount, string $signatureKey): bool
    {
        $keys = array_filter(array_unique(array_map('trim', [
            $this->getServerKey(),
            (string) config('midtrans.signature_key', ''),
            (string) config('midtrans.production_server_key', ''),
            (string) env('MIDTRANS_PRODUCTION_SERVER_KEY', ''),
        ])));

        foreach ($keys as $key) {
            $expectedSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$key);

            if (hash_equals($expectedSignature, $signatureKey)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Terjemahkan status transaksi Midtrans ke status aplikasi TECHNOVA.
     */
    public function mapTransactionStatus(string $transactionStatus, ?string $fraudStatus = null): string
    {
        return match ($transactionStatus) {
            'capture' => ($fraudStatus === 'challenge') ? 'challenge' : 'success',
            'settlement' => 'success',
            'pending' => 'pending',
            'deny' => 'failed',
            'expire', 'expired' => 'expired',
            'cancel', 'cancelled' => 'cancelled',
            default => 'pending',
        };
    }

    /**
     * Proses payload notifikasi webhook dari Midtrans dan lakukan auto-unlock akses konten.
     *
     * @param  array<string, mixed>  $payload
     *
     * @throws RuntimeException
     */
    public function handleNotification(array $payload): Transaksi
    {
        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');

        $signatureValid = $this->verifySignature($orderId, $statusCode, $grossAmount, $signatureKey);

        $transaksi = Transaksi::with(['user', 'detailTransaksis.produk'])
            ->where('order_id', $orderId)
            ->first();

        if (! $signatureValid) {
            $allowSandboxFallback = config('midtrans.allow_sandbox_api_fallback');
            $canFallbackToCoreApi = ! config('midtrans.is_production', false)
                && $transaksi !== null
                && ($allowSandboxFallback === null ? ! app()->runningUnitTests() : (bool) $allowSandboxFallback);

            if ($canFallbackToCoreApi) {
                $apiPayload = $this->checkTransactionStatus($orderId);

                if (
                    isset($apiPayload['transaction_status'], $apiPayload['order_id'], $apiPayload['gross_amount'])
                    && (string) $apiPayload['order_id'] === $transaksi->order_id
                    && is_numeric($apiPayload['gross_amount'])
                    && abs((float) $apiPayload['gross_amount'] - (float) $transaksi->total_harga) <= 0.01
                ) {
                    Log::info('Midtrans Sandbox webhook diverifikasi melalui Core API status fallback', [
                        'order_id' => $orderId,
                        'transaction_status' => $apiPayload['transaction_status'],
                    ]);

                    $payload = $apiPayload;
                    $grossAmount = (string) $apiPayload['gross_amount'];
                    $signatureValid = true;
                }
            }
        }

        if (! $signatureValid) {
            Log::warning('Midtrans webhook invalid signature', [
                'order_id' => $orderId,
                'signature_key' => $signatureKey,
            ]);

            throw new RuntimeException('Invalid Midtrans notification signature.');
        }

        if ($transaksi === null) {
            Log::warning('Midtrans webhook: transaksi tidak ditemukan', ['order_id' => $orderId]);
            throw new RuntimeException("Transaksi dengan order_id '{$orderId}' tidak ditemukan.");
        }

        if (! is_numeric($grossAmount) || abs((float) $grossAmount - (float) $transaksi->total_harga) > 0.01) {
            Log::warning('Midtrans webhook: gross_amount tidak sesuai dengan total transaksi', [
                'order_id' => $orderId,
                'expected_amount' => (float) $transaksi->total_harga,
                'received_amount' => $grossAmount,
            ]);

            throw new RuntimeException('Jumlah pembayaran (gross_amount) tidak sesuai dengan total transaksi.');
        }

        $transactionStatus = (string) ($payload['transaction_status'] ?? '');
        $fraudStatus = isset($payload['fraud_status']) ? (string) $payload['fraud_status'] : null;
        $paymentType = isset($payload['payment_type']) ? (string) $payload['payment_type'] : null;

        $newStatus = $this->mapTransactionStatus($transactionStatus, $fraudStatus);
        $wasAlreadyPaid = $transaksi->status_pembayaran === 'success';

        $this->applyTransactionUpdate($transaksi, $newStatus, $paymentType, $payload);

        if (! $wasAlreadyPaid && $newStatus === 'success') {
            $this->sendPaymentSuccessNotification($transaksi);
        }

        return $transaksi->fresh(['detailTransaksis.produk']);
    }

    /**
     * Cek status transaksi langsung ke server Midtrans (Core API).
     *
     * @return array<string, mixed>
     */
    public function checkTransactionStatus(string $orderId): array
    {
        $serverKey = $this->getServerKey();
        $url = rtrim($this->getApiBaseUrl(), '/').'/v2/'.$orderId.'/status';

        $response = Http::withHeaders([
            'Authorization' => 'Basic '.base64_encode($serverKey.':'),
            'Accept' => 'application/json',
        ])
            ->connectTimeout(5)
            ->timeout(10)
            ->get($url);

        if (in_array($response->status(), [401, 403], true)) {
            Log::warning('Midtrans Core API status check ditolak', [
                'order_id' => $orderId,
                'http_status' => $response->status(),
                'body' => $response->body(),
            ]);
        }

        return $response->json() ?? [];
    }

    /**
     * Sinkronisasi status transaksi langsung dari Midtrans Core API dan buka akses bila sukses.
     */
    public function syncTransactionStatus(Transaksi $transaksi): Transaksi
    {
        $statusPayload = $this->checkTransactionStatus($transaksi->order_id);

        if (! isset($statusPayload['transaction_status']) && isset($statusPayload['error'])) {
            throw new RuntimeException(
                'Midtrans Core API menolak pengecekan status ('.$statusPayload['error'].'). Pastikan MIDTRANS_SERVER_KEY dan MIDTRANS_SIGNATURE_KEY pada .env sesuai dengan kunci Sandbox/Access Keys di Dashboard Midtrans.'
            );
        }

        if (isset($statusPayload['transaction_status'])) {
            if (isset($statusPayload['order_id']) && (string) $statusPayload['order_id'] !== $transaksi->order_id) {
                throw new RuntimeException('Order ID dari Midtrans tidak cocok dengan transaksi.');
            }

            if (isset($statusPayload['gross_amount']) && (! is_numeric($statusPayload['gross_amount']) || abs((float) $statusPayload['gross_amount'] - (float) $transaksi->total_harga) > 0.01)) {
                Log::warning('Midtrans syncStatus: gross_amount tidak sesuai dengan total transaksi', [
                    'order_id' => $transaksi->order_id,
                    'expected_amount' => (float) $transaksi->total_harga,
                    'received_amount' => $statusPayload['gross_amount'],
                ]);

                throw new RuntimeException('Jumlah pembayaran dari Midtrans tidak sesuai dengan total transaksi.');
            }

            $transactionStatus = (string) $statusPayload['transaction_status'];
            $fraudStatus = isset($statusPayload['fraud_status']) ? (string) $statusPayload['fraud_status'] : null;
            $paymentType = isset($statusPayload['payment_type']) ? (string) $statusPayload['payment_type'] : null;

            $newStatus = $this->mapTransactionStatus($transactionStatus, $fraudStatus);
            $wasAlreadyPaid = $transaksi->status_pembayaran === 'success';

            $this->applyTransactionUpdate($transaksi, $newStatus, $paymentType, $statusPayload);

            if (! $wasAlreadyPaid && $newStatus === 'success') {
                $this->sendPaymentSuccessNotification($transaksi);
            }
        }

        return $transaksi->fresh(['user:id,name,email,no_whatsapp', 'detailTransaksis.produk.kategori', 'detailTransaksis.produk.materis']);
    }

    /**
     * Perbarui status transaksi di database dan buka akses produk bila pembayaran berhasil.
     *
     * @param  array<string, mixed>  $payload
     */
    private function applyTransactionUpdate(Transaksi $transaksi, string $newStatus, ?string $paymentType, array $payload): void
    {
        DB::transaction(function () use ($transaksi, $newStatus, $paymentType, $payload): void {
            $updateData = [
                'status_pembayaran' => $newStatus,
                'payload_midtrans' => $payload,
            ];

            if ($paymentType !== null) {
                $updateData['metode_pembayaran'] = $paymentType;
            }

            if ($newStatus === 'success') {
                $updateData['paid_at'] = $transaksi->paid_at ?? now();

                $transaksi->loadMissing('detailTransaksis');
                foreach ($transaksi->detailTransaksis as $detail) {
                    AksesProduk::updateOrCreate(
                        [
                            'id_user' => $transaksi->id_user,
                            'id_produk' => $detail->id_produk,
                        ],
                        [
                            'status_akses' => 'Unlocked',
                        ]
                    );
                }
            }

            $transaksi->update($updateData);
        });
    }

    /**
     * Kirim notifikasi email & database ke user setelah pembayaran berhasil.
     */
    private function sendPaymentSuccessNotification(Transaksi $transaksi): void
    {
        try {
            $transaksi->loadMissing(['user', 'detailTransaksis.produk']);
            $transaksi->user?->notify(new PembayaranBerhasilNotification($transaksi));
        } catch (\Throwable $e) {
            Log::warning('Gagal mengirim notifikasi email pembayaran berhasil', [
                'order_id' => $transaksi->order_id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}

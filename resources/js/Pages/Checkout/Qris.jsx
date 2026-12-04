import React, { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';

export default function Qris({ product = null, midtrans = {} }) {
    const { auth } = usePage().props;
    const authUser = auth?.user;

    const [loading, setLoading] = useState(false);
    const [checkingStatus, setCheckingStatus] = useState(false);
    const [orderData, setOrderData] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [statusMessage, setStatusMessage] = useState('');
    const [snapReady, setSnapReady] = useState(false);

    const itemTitle = product?.nama_produk || 'ESP32 untuk IoT';
    const itemCategory = product?.kategori?.nama_kategori || 'Kursus';
    const itemMeta = product ? `${product.level || 'Semua Level'} · ${product.format || 'Video + Proyek'}` : 'Pemula · 18 materi';
    const itemPrice = Number(product?.harga ?? 149000);
    const formattedPrice = `Rp${itemPrice.toLocaleString('id-ID')}`;
    const buyerName = authUser?.name || 'Peserta TECHNOVA';
    const buyerEmail = authUser?.email || 'peserta@technova.id';
    const backHref = product?.id ? `/kursus/${product.id}` : '/kursus';

    // Load Midtrans Snap.js dynamically when client_key is available
    useEffect(() => {
        if (!midtrans?.client_key || !midtrans?.snap_js_url) {
            return;
        }
        if (window.snap) {
            setSnapReady(true);
            return;
        }

        const existingScript = document.querySelector('script[data-midtrans-snap="true"]');
        if (existingScript) {
            existingScript.addEventListener('load', () => setSnapReady(true));
            return;
        }

        const script = document.createElement('script');
        script.src = midtrans.snap_js_url;
        script.setAttribute('data-client-key', midtrans.client_key);
        script.setAttribute('data-midtrans-snap', 'true');
        script.async = true;
        script.onload = () => setSnapReady(true);
        document.body.appendChild(script);
    }, [midtrans?.client_key, midtrans?.snap_js_url]);

    const getCsrfToken = () =>
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const syncAndCheckStatus = async (orderIdToCheck) => {
        if (!orderIdToCheck) return;
        setCheckingStatus(true);
        setErrorMessage('');
        try {
            const res = await fetch(`/api/transactions/${orderIdToCheck}/sync-status`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
                credentials: 'same-origin',
            });
            const json = await res.json();
            if (!res.ok) {
                setErrorMessage(json?.message || 'Gagal memeriksa status pembayaran.');
                return;
            }
            const status = json?.data?.status_pembayaran;
            if (status === 'success') {
                const productQuery = product?.id ? `product_id=${product.id}&` : '';
                router.visit(`/checkout/sukses?${productQuery}order_id=${encodeURIComponent(orderIdToCheck)}`);
            } else {
                setStatusMessage(`Status transaksi #${orderIdToCheck}: ${status || 'pending'}. Silakan selesaikan pembayaran.`);
            }
        } catch {
            setErrorMessage('Terjadi kesalahan jaringan saat memeriksa status pembayaran.');
        } finally {
            setCheckingStatus(false);
        }
    };

    const handlePayWithMidtrans = async () => {
        if (!authUser) {
            router.visit('/login');
            return;
        }

        setLoading(true);
        setErrorMessage('');
        setStatusMessage('');

        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    id_produk: product?.id || 1,
                }),
            });

            const json = await res.json();

            if (!res.ok) {
                setErrorMessage(json?.message || 'Gagal memproses checkout Midtrans.');
                return;
            }

            const data = json?.data;
            if (data?.is_free) {
                const productQuery = product?.id ? `?product_id=${product.id}` : '';
                router.visit(`/checkout/sukses${productQuery}`);
                return;
            }

            setOrderData(data);

            if (window.snap && data?.snap_token) {
                window.snap.pay(data.snap_token, {
                    onSuccess: () => {
                        syncAndCheckStatus(data.order_id);
                    },
                    onPending: () => {
                        setStatusMessage(`Menunggu pembayaran untuk Order #${data.order_id}.`);
                    },
                    onError: () => {
                        setErrorMessage('Pembayaran gagal atau dibatalkan pada jendela Midtrans.');
                    },
                    onClose: () => {
                        setStatusMessage(`Jendela pembayaran ditutup. Anda dapat melanjutkan pembayaran atau cek status Order #${data.order_id}.`);
                    },
                });
            } else if (data?.redirect_url) {
                window.open(data.redirect_url, '_blank', 'noopener,noreferrer');
                setStatusMessage(`Halaman pembayaran Midtrans dibuka untuk Order #${data.order_id}.`);
            } else {
                setErrorMessage('Token Midtrans belum tersedia. Pastikan MIDTRANS_CLIENT_KEY dan MIDTRANS_SERVER_KEY sudah diisi di .env.');
            }
        } catch {
            setErrorMessage('Tidak dapat terhubung ke server pembayaran Midtrans.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#F4F8FC] text-[#0A1D33] font-sans">
            <Head title="Pembayaran Midtrans — TECHNOVA" />
            <Navbar active="kursus" />

            {/* Dark Stepper Header (2 Langkah: Pembayaran -> Selesai) */}
            <section className="bg-[#071A2F] text-white">
                <div className="max-w-7xl mx-auto px-6 md:px-14 py-8 space-y-5">
                    <div className="space-y-1.5">
                        <p className="text-[11px] text-[#8FA8C2]">
                            <Link href="/kursus" className="hover:text-white">Kursus</Link> / {itemTitle} / Pembayaran
                        </p>
                        <h1 className="text-3xl font-bold text-white">Pembayaran via Midtrans</h1>
                        <p className="text-sm text-[#AFC4D8]">
                            Selesaikan pembayaran menggunakan QRIS, GoPay, Virtual Account, atau Transfer Bank melalui Midtrans Snap.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10 text-xs max-w-md">
                        <div className="flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-full bg-[#3AE7DF] text-[#071A2F] font-bold flex items-center justify-center">1</span>
                            <span className="font-bold text-white">Pembayaran</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-[#8FA8C2]">
                            <span className="w-6 h-6 rounded-full bg-white/10 text-white font-bold flex items-center justify-center">2</span>
                            <span>Selesai</span>
                        </div>
                    </div>
                </div>
            </section>

            <main className="flex-1 max-w-7xl w-full mx-auto px-6 md:px-14 py-8 space-y-6">
                {!midtrans?.is_configured && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900">
                        <p className="font-bold">Konfigurasi Midtrans Sandbox Belum Diisi</p>
                        <p className="mt-0.5 text-amber-800">
                            Tambahkan <code className="font-mono font-semibold">MIDTRANS_CLIENT_KEY</code> dan{' '}
                            <code className="font-mono font-semibold">MIDTRANS_SERVER_KEY</code> pada file <code className="font-mono">.env</code> agar popup Midtrans Snap aktif.
                        </p>
                    </div>
                )}

                {errorMessage && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 text-xs text-rose-800 font-semibold">
                        {errorMessage}
                    </div>
                )}

                {statusMessage && (
                    <div className="bg-[#E6F8F6] border border-[#3AE7DF] rounded-xl px-4 py-3 text-xs text-[#071A2F] font-semibold">
                        {statusMessage}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left: Midtrans Card & Guide */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="bg-white border border-[#CFE0EE] rounded-2xl p-6 space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-[#0A1D33]">Gateway Pembayaran Midtrans</h2>
                                <span className="bg-[#E0F7FA] text-[#00838F] text-[11px] font-bold px-3 py-1 rounded-full">
                                    {orderData ? `Order #${orderData.order_id}` : 'Siap Dibayar'}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                                <div className="sm:col-span-5 bg-[#071A2F] text-white rounded-xl p-6 text-center space-y-2.5">
                                    <div className="w-12 h-12 mx-auto rounded-xl bg-[#3AE7DF]/15 border border-[#3AE7DF]/40 flex items-center justify-center text-[#3AE7DF] font-black text-sm">
                                        SNAP
                                    </div>
                                    <p className="text-sm font-bold text-white">Midtrans Payment</p>
                                    <p className="text-[11px] text-[#AFC4D8]">
                                        Mendukung QRIS, GoPay, ShopeePay, BCA/BRI/BNI/Mandiri Virtual Account.
                                    </p>
                                    {snapReady && (
                                        <span className="inline-block text-[10px] font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                                            Snap Terhubung
                                        </span>
                                    )}
                                </div>

                                <div className="sm:col-span-7 space-y-4">
                                    <div>
                                        <p className="text-xs text-[#5A6B7F]">Total yang harus dibayar</p>
                                        <p className="text-3xl font-bold text-[#0A1D33] mt-0.5">{formattedPrice}</p>
                                        <p className="text-[11px] text-[#5A6B7F]">Sudah termasuk biaya administrasi Rp0.</p>
                                    </div>
                                    <div className="border-t border-[#CFE0EE] pt-3">
                                        <p className="text-xs font-bold text-[#0A1D33]">Akses otomatis terbuka setelah pembayaran lunas</p>
                                        <p className="text-[11px] text-[#5A6B7F] mt-0.5">
                                            Klik tombol di bawah untuk membuka jendela pembayaran Midtrans Snap.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 text-center">
                                <button
                                    type="button"
                                    disabled={loading}
                                    onClick={handlePayWithMidtrans}
                                    className="w-full h-11 bg-[#3AE7DF] hover:bg-cyan-300 disabled:opacity-60 text-[#0B1F3A] text-xs font-bold rounded-lg transition cursor-pointer"
                                >
                                    {loading ? 'Menghubungkan ke Midtrans...' : 'Bayar Sekarang dengan Midtrans'}
                                </button>

                                {orderData?.order_id && (
                                    <button
                                        type="button"
                                        disabled={checkingStatus}
                                        onClick={() => syncAndCheckStatus(orderData.order_id)}
                                        className="w-full h-10 bg-white border border-[#CFE0EE] hover:bg-slate-50 text-[#0A1D33] text-xs font-bold rounded-lg transition cursor-pointer"
                                    >
                                        {checkingStatus ? 'Memeriksa Status...' : `Cek Status Pembayaran (#${orderData.order_id})`}
                                    </button>
                                )}

                                <Link
                                    href={backHref}
                                    className="inline-block text-xs font-bold text-[#0D7377] hover:underline pt-1"
                                >
                                    &larr; Kembali ke detail kursus
                                </Link>
                            </div>
                        </div>

                        <div className="bg-white border border-[#CFE0EE] rounded-2xl p-6 space-y-4">
                            <h2 className="text-base font-bold text-[#0A1D33]">Cara membayar</h2>
                            <div className="space-y-3 text-xs">
                                <div className="flex items-start gap-3">
                                    <span className="w-6 h-6 rounded-full bg-[#E6F8F6] text-[#0D7377] font-bold flex items-center justify-center shrink-0">1</span>
                                    <div>
                                        <p className="font-bold text-[#0A1D33]">Klik Bayar Sekarang dengan Midtrans</p>
                                        <p className="text-[#5A6B7F]">Sistem akan membuat pesanan dan membuka pop-up pembayaran Midtrans Snap.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="w-6 h-6 rounded-full bg-[#E6F8F6] text-[#0D7377] font-bold flex items-center justify-center shrink-0">2</span>
                                    <div>
                                        <p className="font-bold text-[#0A1D33]">Pilih metode bayar dan selesaikan transaksi</p>
                                        <p className="text-[#5A6B7F]">Pilih QRIS, e-wallet, atau Virtual Account senilai {formattedPrice}.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="w-6 h-6 rounded-full bg-[#E6F8F6] text-[#0D7377] font-bold flex items-center justify-center shrink-0">3</span>
                                    <div>
                                        <p className="font-bold text-[#0A1D33]">Akses terbuka otomatis</p>
                                        <p className="text-[#5A6B7F]">Setelah pembayaran terverifikasi, Anda akan diarahkan ke halaman bukti pembayaran.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Order Box */}
                    <div className="lg:col-span-4 space-y-3">
                        <div className="bg-white border border-[#CFE0EE] rounded-2xl p-6 space-y-4">
                            <h2 className="text-lg font-bold text-[#0A1D33]">Pesanan Anda</h2>
                            <p className="text-xs font-bold text-[#0D7377]">
                                {orderData?.order_id ? `#${orderData.order_id}` : 'Menunggu Checkout'}
                            </p>

                            <div className="flex items-center gap-3 pb-4 border-b border-[#CFE0EE]">
                                <img
                                    src="/images/figma/hero-about.png"
                                    alt={itemTitle}
                                    className="w-14 h-14 rounded-lg object-cover shrink-0"
                                />
                                <div>
                                    <p className="text-[11px] font-bold text-[#0D7377]">{itemCategory}</p>
                                    <p className="text-sm font-bold text-[#0A1D33]">{itemTitle}</p>
                                    <p className="text-[11px] text-[#5A6B7F]">{itemMeta}</p>
                                </div>
                            </div>

                            <div className="space-y-2 text-xs pb-4 border-b border-[#CFE0EE]">
                                <div className="flex justify-between"><span className="text-[#5A6B7F]">Harga kursus</span><span className="font-bold">{formattedPrice}</span></div>
                                <div className="flex justify-between"><span className="text-[#5A6B7F]">Biaya tambahan</span><span className="font-bold">Rp0</span></div>
                                <div className="flex justify-between pt-1"><span className="text-[#5A6B7F]">Total</span><span className="text-base font-bold">{formattedPrice}</span></div>
                            </div>

                            <div className="space-y-1 text-xs">
                                <div className="flex justify-between"><span className="text-[#5A6B7F]">Pembeli</span><span className="font-bold">{buyerName}</span></div>
                                <p className="text-[11px] text-[#5A6B7F]">{buyerEmail}</p>
                                <div className="flex justify-between pt-1"><span className="text-[#5A6B7F]">Gateway</span><span className="font-bold">Midtrans Snap</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

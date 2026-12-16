import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';

export default function Qris({ product = null, midtrans = {} }) {
    const { auth } = usePage().props;
    const authUser = auth?.user;

    const [loading, setLoading] = useState(true);
    const [checkingStatus, setCheckingStatus] = useState(false);
    const [orderData, setOrderData] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [statusMessage, setStatusMessage] = useState('');
    const [snapReady, setSnapReady] = useState(false);
    const [embedded, setEmbedded] = useState(false);

    const initializedRef = useRef(false);
    const embeddedTokenRef = useRef(null);
    const redirectingRef = useRef(false);
    const pollTimerRef = useRef(null);

    const itemTitle = product?.nama_produk || 'Produk / Kursus TECHNOVA';
    const itemCategory = product?.kategori?.nama_kategori || 'Kursus';
    const itemMeta = product ? `${product.level || 'Semua Level'} · ${product.format || 'Video + Proyek'}` : 'Pemula';
    const itemPrice = Number(product?.harga ?? 0);
    const formattedPrice = `Rp${itemPrice.toLocaleString('id-ID')}`;
    const buyerName = authUser?.name || 'Peserta TECHNOVA';
    const buyerEmail = authUser?.email || 'peserta@technova.id';

    const backHref = product?.id
        ? itemCategory === 'Digital Products'
            ? `/produk-digital/${product.id}`
            : itemCategory === 'Projects'
              ? `/proyek/${product.id}`
              : `/kursus/${product.id}`
        : '/kursus';

    const getCsrfToken = () =>
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const cleanupSnap = useCallback(() => {
        if (pollTimerRef.current) {
            clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
        }
        try {
            if (window.snap && typeof window.snap.hide === 'function') {
                window.snap.hide();
            }
        } catch {
            // Ignore Snap hide errors when not actively embedded
        }
        const container = document.getElementById('snap-container');
        if (container) {
            container.innerHTML = '';
        }
        embeddedTokenRef.current = null;
        setEmbedded(false);
    }, []);

    const redirectToSuccess = useCallback(
        (orderIdToVisit) => {
            if (redirectingRef.current) return;
            redirectingRef.current = true;
            cleanupSnap();
            const productQuery = product?.id ? `product_id=${product.id}&` : '';
            router.visit(`/checkout/sukses?${productQuery}order_id=${encodeURIComponent(orderIdToVisit)}`, {
                replace: true,
            });
        },
        [cleanupSnap, product?.id]
    );

    const syncAndCheckStatus = useCallback(
        async (orderIdToCheck, { silent = false } = {}) => {
            if (!orderIdToCheck || redirectingRef.current) return;
            if (!silent) {
                setCheckingStatus(true);
                setErrorMessage('');
            }
            try {
                const res = await fetch(`/api/transactions/${encodeURIComponent(orderIdToCheck)}/sync-status`, {
                    method: 'GET',
                    headers: { Accept: 'application/json' },
                    credentials: 'same-origin',
                });
                const json = await res.json().catch(() => ({}));
                if (!res.ok) {
                    if (!silent) {
                        setErrorMessage(json?.message || 'Gagal memeriksa status pembayaran.');
                    }
                    return;
                }
                const status = json?.data?.status_pembayaran;
                if (status === 'success' || status === 'settlement' || status === 'capture' || json?.data?.is_paid) {
                    redirectToSuccess(orderIdToCheck);
                    return;
                }
                if (['failed', 'expired', 'cancelled'].includes(status)) {
                    cleanupSnap();
                    setErrorMessage(`Transaksi #${orderIdToCheck} berstatus ${status}. Silakan muat ulang untuk mencoba lagi.`);
                    return;
                }
                if (!silent) {
                    setStatusMessage(`Status transaksi #${orderIdToCheck}: ${status || 'pending'}. Silakan selesaikan pembayaran.`);
                }
            } catch {
                if (!silent) {
                    setErrorMessage('Terjadi kesalahan jaringan saat memeriksa status pembayaran.');
                }
            } finally {
                if (!silent) {
                    setCheckingStatus(false);
                }
            }
        },
        [cleanupSnap, redirectToSuccess]
    );

    // Load Midtrans Snap.js dynamically when client_key is available
    useEffect(() => {
        if (!midtrans?.client_key || !midtrans?.snap_js_url) {
            setLoading(false);
            return;
        }
        if (window.snap) {
            setSnapReady(true);
            return;
        }

        const existingScript = document.querySelector('script[data-midtrans-snap="true"]');
        if (existingScript) {
            const onLoad = () => setSnapReady(true);
            existingScript.addEventListener('load', onLoad);
            return () => existingScript.removeEventListener('load', onLoad);
        }

        const script = document.createElement('script');
        script.src = midtrans.snap_js_url;
        script.setAttribute('data-client-key', midtrans.client_key);
        script.setAttribute('data-midtrans-snap', 'true');
        script.async = true;
        script.onload = () => setSnapReady(true);
        script.onerror = () => {
            setLoading(false);
            setErrorMessage('Gagal memuat skrip Midtrans Snap.');
        };
        document.body.appendChild(script);
    }, [midtrans?.client_key, midtrans?.snap_js_url]);

    // Cleanup Snap & polling timer on unmount
    useEffect(() => {
        return () => {
            cleanupSnap();
        };
    }, [cleanupSnap]);

    // Poll transaction status gently while waiting for Midtrans payment completion
    useEffect(() => {
        if (!orderData?.order_id || redirectingRef.current) return;

        if (pollTimerRef.current) {
            clearInterval(pollTimerRef.current);
        }

        pollTimerRef.current = setInterval(() => {
            syncAndCheckStatus(orderData.order_id, { silent: true });
        }, 4000);

        return () => {
            if (pollTimerRef.current) {
                clearInterval(pollTimerRef.current);
                pollTimerRef.current = null;
            }
        };
    }, [orderData?.order_id, syncAndCheckStatus]);

    // Create or reuse pending checkout & embed Snap cleanly once
    const startCheckoutAndEmbed = useCallback(async () => {
        if (!authUser) {
            router.visit('/login');
            return;
        }

        if (!product?.id) {
            setLoading(false);
            setErrorMessage('Produk tidak dipilih atau tidak ditemukan.');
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
                body: JSON.stringify({ id_produk: product.id }),
            });

            const json = await res.json().catch(() => ({}));

            if (!res.ok) {
                if (res.status === 422 && (json?.message || '').toLowerCase().includes('sudah memiliki akses')) {
                    router.visit('/kursus-saya', { replace: true });
                    return;
                }
                setErrorMessage(json?.message || 'Gagal memproses checkout Midtrans.');
                setLoading(false);
                return;
            }

            const data = json?.data;
            if (data?.is_free) {
                router.visit(`/checkout/sukses?product_id=${product.id}`, { replace: true });
                return;
            }

            setOrderData(data);

            if (!window.snap || !data?.snap_token) {
                setLoading(false);
                setErrorMessage('Token Midtrans belum tersedia. Pastikan MIDTRANS_CLIENT_KEY dan MIDTRANS_SERVER_KEY sudah diisi di .env.');
                return;
            }

            // Prevent embedding duplicate Snap iframes for the same token
            if (embeddedTokenRef.current === data.snap_token) {
                setLoading(false);
                return;
            }

            const container = document.getElementById('snap-container');
            if (container && typeof window.snap.embed === 'function') {
                try {
                    if (typeof window.snap.hide === 'function') {
                        window.snap.hide();
                    }
                } catch {
                    // Ignore when nothing embedded yet
                }
                container.innerHTML = '';
                embeddedTokenRef.current = data.snap_token;
                setEmbedded(true);
                setLoading(false);

                window.snap.embed(data.snap_token, {
                    embedId: 'snap-container',
                    onSuccess: () => {
                        setStatusMessage(`Pembayaran diterima untuk Order #${data.order_id}. Memverifikasi dan membuka akses...`);
                        syncAndCheckStatus(data.order_id);
                    },
                    onPending: () => {
                        setStatusMessage(`Menunggu pembayaran untuk Order #${data.order_id}. Setelah selesai membayar, halaman akan otomatis berpindah.`);
                    },
                    onError: () => {
                        setErrorMessage('Pembayaran gagal atau dibatalkan.');
                    },
                    onClose: () => {
                        setStatusMessage(`Silakan selesaikan pembayaran atau klik Cek Status Pembayaran untuk Order #${data.order_id}.`);
                    },
                });
            } else {
                embeddedTokenRef.current = data.snap_token;
                setLoading(false);
                window.snap.pay(data.snap_token, {
                    onSuccess: () => syncAndCheckStatus(data.order_id),
                    onPending: () => setStatusMessage(`Menunggu pembayaran untuk Order #${data.order_id}.`),
                    onError: () => setErrorMessage('Pembayaran gagal atau dibatalkan.'),
                });
            }
        } catch {
            setLoading(false);
            setErrorMessage('Tidak dapat terhubung ke server pembayaran Midtrans.');
        }
    }, [authUser, product?.id, syncAndCheckStatus]);

    useEffect(() => {
        if (!snapReady || initializedRef.current) return;
        initializedRef.current = true;
        startCheckoutAndEmbed();
    }, [snapReady, startCheckoutAndEmbed]);

    return (
        <div className="min-h-screen flex flex-col bg-[#F4F8FC] text-[#0A1D33] font-sans">
            <Head title="Pembayaran Midtrans — TECHNOVA" />
            <Navbar active="kursus" />

            {/* Dark Stepper Header (2 Langkah: Pembayaran -> Selesai) */}
            <section className="bg-[#071A2F] text-white">
                <div className="max-w-7xl mx-auto px-6 md:px-14 py-8 space-y-5">
                    <div className="space-y-1.5">
                        <p className="text-[11px] text-[#8FA8C2]">
                            <Link href={backHref} className="hover:text-white">{itemCategory}</Link> / {itemTitle} / Pembayaran
                        </p>
                        <h1 className="text-3xl font-bold text-white">Pilih Metode Pembayaran</h1>
                        <p className="text-sm text-[#AFC4D8]">
                            Pilih QRIS, GoPay, Virtual Account, atau metode lainnya untuk menyelesaikan pembayaran.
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
                            <code className="font-mono font-semibold">MIDTRANS_SERVER_KEY</code> pada file <code className="font-mono">.env</code> agar metode pembayaran Midtrans tampil.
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
                    {/* Left: Embedded Midtrans Payment Methods */}
                    <div className="lg:col-span-8 space-y-4">
                        <div className="bg-white border border-[#CFE0EE] rounded-2xl p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-[#0A1D33]">Metode Pembayaran Midtrans</h2>
                                <span className="bg-[#E0F7FA] text-[#00838F] text-[11px] font-bold px-3 py-1 rounded-full">
                                    {orderData ? `Order #${orderData.order_id}` : 'Memuat...'}
                                </span>
                            </div>

                            {loading && (
                                <div className="py-12 text-center space-y-3">
                                    <div className="w-8 h-8 border-4 border-[#3AE7DF] border-t-transparent rounded-full animate-spin mx-auto"></div>
                                    <p className="text-xs text-[#5A6B7F] font-medium">
                                        Menyiapkan metode pembayaran Midtrans...
                                    </p>
                                </div>
                            )}

                            {/* Embedded Midtrans Snap Container */}
                            <div
                                id="snap-container"
                                className={`w-full flex justify-center ${embedded ? 'min-h-[480px]' : ''}`}
                            />

                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
                                <Link
                                    href={backHref}
                                    className="text-xs font-bold text-[#0D7377] hover:underline"
                                >
                                    &larr; Kembali ke detail item
                                </Link>

                                {orderData?.order_id && (
                                    <button
                                        type="button"
                                        disabled={checkingStatus}
                                        onClick={() => syncAndCheckStatus(orderData.order_id)}
                                        className="px-4 py-2 bg-[#3AE7DF] hover:bg-cyan-300 text-[#0B1F3A] text-xs font-bold rounded-lg transition cursor-pointer"
                                    >
                                        {checkingStatus ? 'Memeriksa Status...' : 'Cek Status Pembayaran'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Order Box */}
                    <div className="lg:col-span-4 space-y-3">
                        <div className="bg-white border border-[#CFE0EE] rounded-2xl p-6 space-y-4">
                            <h2 className="text-lg font-bold text-[#0A1D33]">Pesanan Anda</h2>
                            <p className="text-xs font-bold text-[#0D7377]">
                                {orderData?.order_id ? `#${orderData.order_id}` : 'Memproses Order...'}
                            </p>

                            <div className="flex items-center gap-3 pb-4 border-b border-[#CFE0EE]">
                                <img
                                    src={product?.thumbnail_url || '/images/figma/hero-about.png'}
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
                                <div className="flex justify-between"><span className="text-[#5A6B7F]">Harga item</span><span className="font-bold">{formattedPrice}</span></div>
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

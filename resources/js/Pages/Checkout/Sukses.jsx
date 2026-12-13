import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Sukses({ product, orderId, initialTransaction = null }) {
    const { auth } = usePage().props;
    const [transaction, setTransaction] = useState(initialTransaction);
    const [loading, setLoading] = useState(!initialTransaction && Boolean(orderId));

    useEffect(() => {
        if (!orderId) return;

        fetch(`/api/transactions/${encodeURIComponent(orderId)}`, {
            headers: { Accept: 'application/json' },
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (json?.data) {
                    setTransaction(json.data);
                }
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [orderId]);

    const firstTxItem = transaction?.items?.[0] || transaction?.detail_transaksis?.[0]?.produk || null;
    const txItemName = firstTxItem?.nama_produk || product?.nama_produk || 'Produk / Kursus TECHNOVA';
    const txMeta = firstTxItem
        ? `${firstTxItem.level || 'Semua Level'} · ${firstTxItem.format || 'Digital Akses'}`
        : (product ? `${product.level || 'Semua Level'} · ${product.format || 'Video + Proyek'}` : 'Akses Konten Digital');

    const totalBayar = transaction?.total_harga ?? product?.harga ?? 0;
    const formattedHarga = Number(totalBayar) > 0
        ? `Rp ${Number(totalBayar).toLocaleString('id-ID')}`
        : 'Gratis';

    const displayOrderId = transaction?.order_id || orderId || '-';
    const buyerName = transaction?.buyer?.name || transaction?.user?.name || auth?.user?.name || 'Pelanggan TECHNOVA';
    const buyerEmail = transaction?.buyer?.email || transaction?.user?.email || auth?.user?.email || '-';
    const paymentMethod = (transaction?.metode_pembayaran || 'QRIS / Midtrans').toUpperCase();
    const isPaid = transaction ? (transaction.is_paid ?? ['success', 'settlement', 'capture'].includes(transaction.status_pembayaran)) : true;

    const categoryName = firstTxItem?.kategori?.nama_kategori || firstTxItem?.kategori || product?.kategori?.nama_kategori;
    const productId = firstTxItem?.id_produk || firstTxItem?.id || product?.id;
    const downloadUrl = firstTxItem?.download_url || (
        categoryName === 'Digital Products' && productId ? `/api/digital-products/${productId}/download` :
        categoryName === 'Projects' && productId ? `/api/projects/${productId}/download` :
        null
    );

    const paidDate = transaction?.paid_at || transaction?.tanggal_transaksi || transaction?.created_at;
    const formattedDate = paidDate
        ? new Date(paidDate).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }) + ' WIB'
        : 'Baru saja';

    return (
        <div className="min-h-screen bg-[#020B1C] text-white font-sans flex flex-col justify-between">
            <Head title="Selesai Pembayaran - TECHNOVA" />

            <header className="border-b border-slate-800/80 px-6 md:px-12 py-4 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-cyan-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <span className="font-bold text-base tracking-widest uppercase">TECHNOVA</span>
                </Link>

                <Link href="/kursus-saya" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition">
                    Masuk ke Portal Belajar &rarr;
                </Link>
            </header>

            <main className="max-w-3xl w-full mx-auto px-6 py-12 flex-1">
                {/* Stepper */}
                <div className="flex items-center justify-center gap-4 mb-10 text-xs font-semibold">
                    <div className="flex items-center gap-2 text-emerald-400">
                        <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-[11px]">✓</span>
                        <span>Pembayaran</span>
                    </div>
                    <span className="w-12 h-px bg-emerald-500/40" />
                    <div className="flex items-center gap-2 text-cyan-400">
                        <span className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-[11px]">2</span>
                        <span>Selesai</span>
                    </div>
                </div>

                <div className="bg-[#09152B] border border-slate-800/80 rounded-2xl p-8 md:p-10 shadow-2xl">
                    <div className="flex flex-col items-center text-center mb-8">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-5 ${
                            isPaid
                                ? 'bg-emerald-500/15 border border-emerald-400/30 text-emerald-400'
                                : 'bg-amber-500/15 border border-amber-400/30 text-amber-400'
                        }`}>
                            {isPaid ? (
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            ) : (
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                        </div>

                        <span className={`text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3 ${
                            isPaid ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                        }`}>
                            {isPaid ? 'PEMBAYARAN TERVERIFIKASI' : `STATUS: ${transaction?.status_pembayaran?.toUpperCase() || 'PENDING'}`}
                        </span>

                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">
                            {isPaid ? 'Terima Kasih! Akses Konten Anda Telah Aktif' : 'Pesanan Sedang Diproses'}
                        </h1>
                        <p className="text-sm text-slate-400 max-w-md">
                            {loading
                                ? 'Memuat rincian bukti pembayaran dari server...'
                                : `Rincian transaksi dan akses belajar untuk ${buyerName} (${buyerEmail}) telah tercatat di akun Anda.`}
                        </p>
                    </div>

                    {/* Item Card */}
                    <div className="bg-[#020B1C] border border-slate-800 rounded-xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 block mb-1">
                                {txMeta}
                            </span>
                            <h2 className="text-base font-bold text-white">{txItemName}</h2>
                        </div>
                        <div className="text-left sm:text-right">
                            <span className="text-xs text-slate-400 block">Total Pembayaran</span>
                            <span className="text-lg font-extrabold text-[#3AE7DF]">{formattedHarga}</span>
                        </div>
                    </div>

                    {/* Receipt Meta Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-slate-800/80 mb-8 text-xs">
                        <div>
                            <span className="text-slate-400 block mb-1">ID Pesanan</span>
                            <span className="font-mono font-bold text-white break-all">{displayOrderId}</span>
                        </div>
                        <div>
                            <span className="text-slate-400 block mb-1">Metode Bayar</span>
                            <span className="font-semibold text-white">{paymentMethod}</span>
                        </div>
                        <div>
                            <span className="text-slate-400 block mb-1">Tanggal</span>
                            <span className="font-semibold text-white">{formattedDate}</span>
                        </div>
                        <div>
                            <span className="text-slate-400 block mb-1">Pembeli</span>
                            <span className="font-semibold text-white">{buyerName}</span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        {downloadUrl ? (
                            <a
                                href={downloadUrl}
                                className="w-full sm:w-auto px-6 py-3 bg-[#00A2B9] hover:bg-[#008C9E] text-white font-bold text-sm rounded-xl transition text-center shadow-lg shadow-cyan-500/20"
                            >
                                Unduh Berkas Sekarang
                            </a>
                        ) : (
                            <Link
                                href={categoryName === 'Courses' && productId ? `/kursus-saya/materi?course_id=${productId}` : '/kursus-saya'}
                                className="w-full sm:w-auto px-6 py-3 bg-[#00A2B9] hover:bg-[#008C9E] text-white font-bold text-sm rounded-xl transition text-center shadow-lg shadow-cyan-500/20"
                            >
                                Buka Materi Sekarang
                            </Link>
                        )}
                        <Link
                            href="/dashboard"
                            className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm rounded-xl transition text-center border border-slate-700"
                        >
                            Kembali ke Dasbor
                        </Link>
                    </div>
                </div>
            </main>

            <footer className="border-t border-slate-800/80 py-5 text-center text-xs text-slate-500">
                &copy; {new Date().getFullYear()} TECHNOVA Engineering Studio &amp; Academy.
            </footer>
        </div>
    );
}

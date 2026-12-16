import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import { formatLevelLabel } from '@/utils/formatLevel';
import { formatPriceLabel, parseNumericPrice } from '@/utils/catalogSort';
import { getYouTubeEmbedUrl } from '@/utils/youtube';

export default function Detail({ id = null, initialProduct = null }) {
    const { auth } = usePage().props;
    const authUser = auth?.user;

    const targetId = id || new URLSearchParams(window.location.search).get('id');
    const [product, setProduct] = useState(initialProduct);
    const [loading, setLoading] = useState(Boolean(targetId) && !initialProduct);
    const [claiming, setClaiming] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3500);
    };

    const loadProductDetail = () => {
        if (!targetId) {
            setLoading(false);
            return;
        }
        fetch(`/api/digital-products/${targetId}`, { headers: { Accept: 'application/json' } })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (json?.data) {
                    setProduct(json.data);
                }
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadProductDetail();
    }, [targetId]);

    const handleClaimFree = async () => {
        if (!product?.id) return;
        setClaiming(true);
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            const res = await fetch(`/api/products/${product.id}/claim-free`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
            });
            const json = await res.json().catch(() => ({}));
            if (res.ok) {
                showToast(json.message || 'Produk digital gratis berhasil diaktifkan ke akun Anda!');
                loadProductDetail();
            } else {
                showToast(json.message || 'Gagal mengaktifkan produk gratis.');
            }
        } catch {
            showToast('Terjadi kesalahan jaringan. Silakan coba lagi.');
        } finally {
            setClaiming(false);
        }
    };

    if (loading && !product) {
        return (
            <div className="min-h-screen flex flex-col bg-[#F8FAFC] font-sans text-slate-900">
                <Head title="Memuat Produk Digital - TECHNOVA" />
                <Navbar active="produk-digital" />
                <div className="flex-1 flex items-center justify-center py-20 text-sm text-slate-500">
                    Memuat detail produk digital...
                </div>
                <Footer />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen flex flex-col bg-[#F8FAFC] font-sans text-slate-900">
                <Head title="Produk Digital Tidak Ditemukan - TECHNOVA" />
                <Navbar active="produk-digital" />
                <div className="flex-1 flex flex-col items-center justify-center py-20 px-6 text-center">
                    <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
                        Produk digital tidak ditemukan
                    </h1>
                    <p className="text-xs text-slate-500 mb-6">
                        Produk yang Anda cari mungkin telah dipindahkan atau dihapus.
                    </p>
                    <Link
                        href="/produk-digital"
                        className="bg-[#0B1727] hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
                    >
                        &larr; Kembali ke Katalog Produk Digital
                    </Link>
                </div>
                <Footer />
            </div>
        );
    }

    const levelLabel = formatLevelLabel(product.level, 'Pemula');
    const priceNum = parseNumericPrice(product.harga);
    const isFree = priceNum <= 0;
    const priceLabel = formatPriceLabel(priceNum);
    const isUnlocked = Boolean(product.is_unlocked);
    const deliverables = Array.isArray(product.yang_didapatkan) ? product.yang_didapatkan : [];
    const benefits = Array.isArray(product.manfaat) ? product.manfaat : [];
    const materis = Array.isArray(product.materis) ? product.materis : [];
    const hasBodySections =
        deliverables.length > 0 ||
        benefits.length > 0 ||
        materis.length > 0 ||
        Boolean(product.persyaratan);

    return (
        <div className="font-sans antialiased bg-[#F8FAFC] text-slate-900 min-h-screen flex flex-col selection:bg-cyan-500 selection:text-white">
            <Head title={`${product.nama_produk} - Produk Digital TECHNOVA`} />

            <Navbar active="produk-digital" />

            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#061426] text-white px-5 py-3 rounded-xl shadow-xl border border-cyan-500/40 flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]" />
                    <span className="text-sm font-medium">{toastMessage}</span>
                </div>
            )}

            {/* ===================== DARK NAVY HERO HEADER ===================== */}
            <section className="bg-[#061426] text-white pt-10 pb-16 px-6 border-b border-slate-800">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs mb-8">
                        <div className="flex items-center gap-2 text-slate-400 min-w-0">
                            <Link href="/" className="hover:text-white transition">Beranda</Link>
                            <span>/</span>
                            <Link href="/produk-digital" className="hover:text-white transition">Produk Digital</Link>
                            <span>/</span>
                            <span className="text-slate-200 truncate max-w-xs">{product.nama_produk}</span>
                        </div>

                        <Link
                            href="/produk-digital"
                            className="text-xs font-semibold text-[#00F0FF] hover:underline flex items-center gap-1.5 self-start sm:self-auto group"
                        >
                            <span className="group-hover:-translate-x-0.5 transition-transform">&larr;</span>
                            <span>Kembali ke katalog produk digital</span>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        {/* Left Headline & Synopsis */}
                        <div className="lg:col-span-8">
                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                {product.format && (
                                    <span className="bg-[#00F0FF]/15 text-[#00F0FF] text-[10px] font-bold px-3 py-1 rounded-full border border-cyan-500/30 uppercase tracking-wider">
                                        {product.format}
                                    </span>
                                )}
                                <span className="bg-white/10 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                    {levelLabel}
                                </span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight mb-4">
                                {product.nama_produk}
                            </h1>

                            {product.deskripsi && (
                                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl font-normal">
                                    {product.deskripsi}
                                </p>
                            )}

                            <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                                {product.format && (
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-cyan-400 font-bold">&#10003;</span>
                                        <span>Format: {product.format}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-1.5">
                                    <span className="text-cyan-400 font-bold">&#10003;</span>
                                    <span>Tingkat {levelLabel}</span>
                                </div>
                                {materis.length > 0 && (
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-cyan-400 font-bold">&#10003;</span>
                                        <span>{materis.length} modul / berkas terstruktur</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Pricing / Action Card */}
                        <div className="lg:col-span-4 bg-[#0A1A2F] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4">
                            {product.thumbnail_url && (
                                <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900 aspect-video flex items-center justify-center">
                                    <img
                                        src={product.thumbnail_url}
                                        alt={product.nama_produk}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}
                                    />
                                </div>
                            )}

                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                HARGA PRODUK DIGITAL
                            </span>
                            <div className={`text-3xl font-black ${isFree ? 'text-emerald-400' : 'text-white'}`}>
                                {priceLabel}
                            </div>

                            <div className="pt-3 border-t border-slate-800 text-xs space-y-2">
                                <div className="flex items-center justify-between text-slate-400">
                                    <span>Format Berkas:</span>
                                    <span className="text-white font-mono text-right">{product.format || 'Digital File'}</span>
                                </div>
                                <div className="flex items-center justify-between text-slate-400">
                                    <span>Tingkat:</span>
                                    <span className="text-white font-semibold">{levelLabel}</span>
                                </div>
                                <div className="flex items-center justify-between text-slate-400">
                                    <span>Status Akses:</span>
                                    <span className={isUnlocked ? 'text-emerald-400 font-bold' : 'text-amber-400 font-semibold'}>
                                        {isUnlocked ? 'Akses Aktif (Unlocked)' : (isFree ? 'Gratis (Perlu Aktivasi)' : 'Belum Dibeli')}
                                    </span>
                                </div>
                            </div>

                            {isUnlocked ? (
                                <div className="space-y-2.5">
                                    {product.is_file_ready !== false && product.download_url && (
                                        <a
                                            href={product.download_url}
                                            onClick={() => showToast('Mengunduh berkas produk digital...')}
                                            className="w-full bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-bold text-xs py-3 rounded-xl transition shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                            </svg>
                                            <span>Unduh Berkas Produk</span>
                                        </a>
                                    )}
                                    {product.pdf_download_url && (
                                        <a
                                            href={product.pdf_download_url}
                                            className="w-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs py-2.5 rounded-xl border border-white/20 transition flex items-center justify-center gap-2"
                                        >
                                            <span>Unduh Lampiran PDF</span>
                                        </a>
                                    )}
                                </div>
                            ) : isFree ? (
                                authUser ? (
                                    <button
                                        type="button"
                                        onClick={handleClaimFree}
                                        disabled={claiming}
                                        className="w-full bg-[#00F0FF] hover:bg-cyan-300 disabled:opacity-50 text-[#061426] font-bold text-xs py-3 rounded-xl transition shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                                    >
                                        <span>{claiming ? 'Mengaktifkan...' : 'Aktifkan Produk Gratis'}</span>
                                        <span>&rarr;</span>
                                    </button>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="w-full bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-bold text-xs py-3 rounded-xl transition shadow-xs flex items-center justify-center gap-2"
                                    >
                                        <span>Masuk untuk Akses Gratis</span>
                                        <span>&rarr;</span>
                                    </Link>
                                )
                            ) : (
                                <Link
                                    href={`/checkout?product_id=${product.id}`}
                                    className="w-full bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-bold text-xs py-3 rounded-xl transition shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                                >
                                    <span>Beli &amp; Akses Produk</span>
                                    <span>&rarr;</span>
                                </Link>
                            )}

                            <p className="text-[11px] text-slate-400 text-center leading-tight">
                                Setelah aktif, produk digital selalu tersedia di menu Kursus Saya &rarr; Produk Digital.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===================== DETAIL CONTENT FROM DATABASE ===================== */}
            <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-8 space-y-6">
                        {deliverables.length > 0 && (
                            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                                <h2 className="text-base font-bold text-slate-900 mb-4">
                                    Yang Akan Anda Dapatkan
                                </h2>
                                <div className="divide-y divide-slate-100">
                                    {deliverables.map((item, idx) => (
                                        <div key={idx} className="py-3 flex items-center gap-3">
                                            <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                                                {String(idx + 1).padStart(2, '0')}
                                            </span>
                                            <span className="text-xs font-bold text-slate-900">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {materis.length > 0 && (
                            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                                <h2 className="text-base font-bold text-slate-900 mb-4">
                                    Isi Modul &amp; Materi ({materis.length})
                                </h2>
                                <div className="divide-y divide-slate-100">
                                    {materis.map((mod, idx) => {
                                        const embedUrl = !mod.is_locked ? getYouTubeEmbedUrl(mod.konten_url) : null;
                                        return (
                                            <div key={mod.id || idx} className="py-3.5 space-y-2.5">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-start gap-3">
                                                        <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                                                            {String(mod.urutan || idx + 1).padStart(2, '0')}
                                                        </span>
                                                        <div>
                                                            {mod.judul_modul && (
                                                                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-700 block">
                                                                    {mod.judul_modul}
                                                                </span>
                                                            )}
                                                            <h3 className="text-xs font-bold text-slate-900">{mod.judul_materi}</h3>
                                                            {mod.deskripsi && (
                                                                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                                                                    {mod.deskripsi}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {!mod.is_locked && mod.konten_url && !embedUrl && (
                                                        <a
                                                            href={mod.konten_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="bg-[#0B1727] text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shrink-0"
                                                        >
                                                            Buka &rarr;
                                                        </a>
                                                    )}
                                                </div>

                                                {embedUrl && (
                                                    <div className="rounded-xl overflow-hidden border border-slate-200 aspect-video">
                                                        <iframe
                                                            src={embedUrl}
                                                            title={mod.judul_materi}
                                                            className="w-full h-full border-0"
                                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                            allowFullScreen
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {benefits.length > 0 && (
                            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                                <h2 className="text-base font-bold text-slate-900 mb-3">
                                    Manfaat &amp; Kegunaan Produk
                                </h2>
                                <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                                    {benefits.map((b, idx) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <span className="text-cyan-600 font-bold mt-0.5">&#10003;</span>
                                            <span>{b}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {product.persyaratan && (
                            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                                <h2 className="text-base font-bold text-slate-900 mb-2">
                                    Persyaratan &amp; Spesifikasi Akses
                                </h2>
                                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                                    {product.persyaratan}
                                </p>
                            </div>
                        )}

                        {!hasBodySections && product.deskripsi && (
                            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                                <h2 className="text-base font-bold text-slate-900 mb-2">
                                    Ringkasan Produk Digital
                                </h2>
                                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                                    {product.deskripsi}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-[#DDF7F2] border border-[#BCEEE4] rounded-2xl p-5">
                            <h3 className="text-xs font-bold text-[#0A5450] block mb-1">
                                Akses Siap Pakai di Portal Akun
                            </h3>
                            <p className="text-xs text-[#136A63] leading-relaxed">
                                Berkas utama dan lampiran PDF yang diunggah Admin dapat diunduh langsung kapan saja setelah aktivasi atau pembayaran berhasil.
                            </p>
                        </div>

                        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                            <h3 className="text-xs font-bold text-slate-900 mb-2">
                                Butuh Pendampingan Implementasi?
                            </h3>
                            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                                Jika Anda membutuhkan penyesuaian modul atau konsultasi implementasi teknis, hubungi tim TECHNOVA.
                            </p>
                            <Link
                                href="/kontak"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 hover:text-cyan-700"
                            >
                                <span>Konsultasikan Kebutuhan</span>
                                <span>&rarr;</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

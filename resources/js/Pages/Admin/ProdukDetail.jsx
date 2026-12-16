import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import { formatLevelLabel } from '@/utils/formatLevel';
import { formatPriceLabel, parseNumericPrice } from '@/utils/catalogSort';
import { getYouTubeThumbnailUrl } from '@/utils/youtube';

export default function ProdukDetail({ course = null, initialIsUnlocked = false }) {
    const { auth } = usePage().props;
    const authUser = auth?.user;

    const [courseDetail, setCourseDetail] = useState(course);
    const [enrolled, setEnrolled] = useState(Boolean(initialIsUnlocked || course?.is_unlocked));
    const [claiming, setClaiming] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    useEffect(() => {
        if (!course?.id) return;
        fetch(`/api/courses/${course.id}`, { headers: { Accept: 'application/json' } })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (json?.data) {
                    setCourseDetail(json.data);
                    setEnrolled(Boolean(json.data.is_unlocked));
                }
            })
            .catch(() => {});
    }, [course?.id]);

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3500);
    };

    const handleClaimFreeCourse = async () => {
        if (!courseDetail?.id) return;
        setClaiming(true);
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            const res = await fetch(`/api/products/${courseDetail.id}/claim-free`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
            });
            const json = await res.json().catch(() => ({}));
            if (res.ok) {
                setEnrolled(true);
                if (json?.data?.video_url) {
                    setCourseDetail((prev) => (prev ? { ...prev, is_unlocked: true, video_url: json.data.video_url } : prev));
                }
                showToast(json.message || 'Kursus gratis berhasil diaktifkan ke akun Anda.');
            } else {
                showToast(json.message || 'Gagal mengaktifkan kursus gratis.');
            }
        } catch {
            showToast('Terjadi kesalahan jaringan. Silakan coba lagi.');
        } finally {
            setClaiming(false);
        }
    };

    if (!courseDetail) {
        return (
            <div className="min-h-screen flex flex-col bg-[#F8FAFC] font-sans text-slate-900">
                <Head title="Kursus Tidak Ditemukan - TECHNOVA" />
                <Navbar active="kursus" />
                <div className="flex-1 flex flex-col items-center justify-center py-20 px-6 text-center">
                    <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Kursus tidak ditemukan</h1>
                    <p className="text-xs text-slate-500 mb-6">
                        Kursus yang Anda cari belum tersedia atau telah dihapus dari katalog.
                    </p>
                    <Link
                        href="/kursus"
                        className="bg-[#0B1727] hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
                    >
                        &larr; Kembali ke Katalog Kursus
                    </Link>
                </div>
                <Footer />
            </div>
        );
    }

    const levelLabel = formatLevelLabel(courseDetail.level, 'Pemula');
    const numericPrice = parseNumericPrice(courseDetail.harga);
    const isFree = numericPrice <= 0;
    const priceLabel = formatPriceLabel(numericPrice);
    const modules = Array.isArray(courseDetail.materis) ? courseDetail.materis : [];
    const learningPoints = Array.isArray(courseDetail.manfaat) ? courseDetail.manfaat : [];
    const perks = Array.isArray(courseDetail.yang_didapatkan) ? courseDetail.yang_didapatkan : [];
    const previewImage =
        courseDetail.thumbnail_url || getYouTubeThumbnailUrl(courseDetail.video_url) || null;
    const hasCustomSections =
        learningPoints.length > 0 || perks.length > 0 || Boolean(courseDetail.persyaratan);

    return (
        <div className="font-sans antialiased bg-[#F8FAFC] text-slate-900 min-h-screen flex flex-col selection:bg-cyan-500 selection:text-white">
            <Head title={`${courseDetail.nama_produk} - TECHNOVA`} />

            <Navbar active="kursus" />

            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#061426] text-white px-5 py-3 rounded-xl shadow-xl border border-cyan-500/40 flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]" />
                    <span className="text-sm font-medium">{toastMessage}</span>
                </div>
            )}

            {/* ===================== HERO DETAIL ===================== */}
            <section className="bg-[#061426] text-white pt-10 pb-16 px-6 border-b border-slate-800">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs mb-8">
                        <div className="flex items-center gap-2 text-slate-400 min-w-0">
                            <Link href="/" className="hover:text-white transition">Beranda</Link>
                            <span>/</span>
                            <Link href="/kursus" className="hover:text-white transition">Kursus</Link>
                            <span>/</span>
                            <span className="text-slate-200 truncate max-w-xs">{courseDetail.nama_produk}</span>
                        </div>

                        <Link
                            href="/kursus"
                            className="text-xs font-semibold text-[#00F0FF] hover:underline flex items-center gap-1.5 self-start sm:self-auto group"
                        >
                            <span className="group-hover:-translate-x-0.5 transition-transform">&larr;</span>
                            <span>Kembali ke katalog kursus</span>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        {/* Left Info */}
                        <div className="lg:col-span-7">
                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                {courseDetail.format && (
                                    <span className="bg-[#00F0FF]/15 text-[#00F0FF] text-[10px] font-bold px-3 py-1 rounded-full border border-cyan-500/30 uppercase tracking-wider">
                                        {courseDetail.format}
                                    </span>
                                )}
                                <span className="bg-white/10 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                    {levelLabel}
                                </span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight mb-4">
                                {courseDetail.nama_produk}
                            </h1>

                            {courseDetail.deskripsi && (
                                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                                    {courseDetail.deskripsi}
                                </p>
                            )}

                            <div className="mt-7 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="text-cyan-400 font-bold">&#10003;</span>
                                    <span>
                                        {modules.length > 0 ? `${modules.length} modul materi` : 'Pembelajaran Video Terpadu'}
                                    </span>
                                </span>
                                {courseDetail.format && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="text-cyan-400 font-bold">&#10003;</span>
                                        <span>{courseDetail.format}</span>
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="text-cyan-400 font-bold">&#10003;</span>
                                    <span>Tingkat {levelLabel}</span>
                                </span>
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                {enrolled ? (
                                    <Link
                                        href={`/kursus-saya/materi?course_id=${courseDetail.id}`}
                                        className="bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-extrabold text-xs px-6 py-3 rounded-xl transition inline-flex items-center gap-2 shadow-sm"
                                    >
                                        <span>Mulai Belajar Sekarang</span>
                                        <span>&rarr;</span>
                                    </Link>
                                ) : isFree ? (
                                    authUser ? (
                                        <button
                                            type="button"
                                            onClick={handleClaimFreeCourse}
                                            disabled={claiming}
                                            className="bg-[#00F0FF] hover:bg-cyan-300 disabled:opacity-50 text-[#061426] font-extrabold text-xs px-6 py-3 rounded-xl transition inline-flex items-center gap-2 cursor-pointer"
                                        >
                                            <span>{claiming ? 'Mengaktifkan...' : 'Aktifkan Kursus Gratis'}</span>
                                            <span>&rarr;</span>
                                        </button>
                                    ) : (
                                        <Link
                                            href="/login"
                                            className="bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-extrabold text-xs px-6 py-3 rounded-xl transition inline-flex items-center gap-2"
                                        >
                                            <span>Masuk untuk Akses Gratis</span>
                                            <span>&rarr;</span>
                                        </Link>
                                    )
                                ) : (
                                    <Link
                                        href={`/checkout?product_id=${courseDetail.id}`}
                                        className="bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-extrabold text-xs px-6 py-3 rounded-xl transition inline-flex items-center gap-2"
                                    >
                                        <span>Beli &amp; Akses Kursus</span>
                                        <span>&rarr;</span>
                                    </Link>
                                )}

                                {enrolled && courseDetail.pdf_download_url && (
                                    <a
                                        href={courseDetail.pdf_download_url}
                                        className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-5 py-3 rounded-xl border border-white/20 transition inline-flex items-center gap-2"
                                    >
                                        <span>Unduh Lampiran PDF</span>
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Right Thumbnail & Access Summary Card */}
                        <div className="lg:col-span-5 bg-[#0A1A2F] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4">
                            {previewImage && (
                                <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900 aspect-video flex items-center justify-center">
                                    <img
                                        src={previewImage}
                                        alt={courseDetail.nama_produk}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}
                                    />
                                </div>
                            )}

                            <div className="flex items-baseline justify-between pt-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                    BIAYA KURSUS
                                </span>
                                <span className={`text-2xl font-black ${isFree ? 'text-emerald-400' : 'text-white'}`}>
                                    {priceLabel}
                                </span>
                            </div>

                            <div className="pt-3 border-t border-slate-800 text-xs space-y-2">
                                <div className="flex items-center justify-between text-slate-400">
                                    <span>Tingkat:</span>
                                    <span className="text-white font-semibold">{levelLabel}</span>
                                </div>
                                <div className="flex items-center justify-between text-slate-400">
                                    <span>Format:</span>
                                    <span className="text-white font-semibold">{courseDetail.format || 'Video Online'}</span>
                                </div>
                                <div className="flex items-center justify-between text-slate-400">
                                    <span>Status Akses:</span>
                                    <span className={enrolled ? 'text-emerald-400 font-bold' : 'text-amber-400 font-semibold'}>
                                        {enrolled ? 'Aktif (Unlocked)' : (isFree ? 'Gratis (Perlu Aktivasi)' : 'Terkunci')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===================== BODY DETAILS FROM DATABASE ===================== */}
            <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-8 space-y-6">
                        {/* Kurikulum / Materi */}
                        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base font-bold text-slate-900">
                                    Materi Pembelajaran
                                </h2>
                                <span className="text-[11px] font-semibold text-slate-500">
                                    {modules.length > 0 ? `${modules.length} sesi` : (courseDetail.video_url ? '1 video utama' : 'Kurikulum terpadu')}
                                </span>
                            </div>

                            {modules.length > 0 ? (
                                <div className="divide-y divide-slate-100">
                                    {modules.map((mod, idx) => {
                                        const canOpen = !mod.is_locked;
                                        return (
                                            <div key={mod.id || idx} className="py-3.5 flex items-start justify-between gap-4">
                                                <div className="flex items-start gap-3 min-w-0">
                                                    <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                                                        {String(mod.urutan || idx + 1).padStart(2, '0')}
                                                    </span>
                                                    <div className="min-w-0">
                                                        {mod.judul_modul && (
                                                            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-700 block">
                                                                {mod.judul_modul}
                                                            </span>
                                                        )}
                                                        <p className="text-xs font-bold text-slate-900">
                                                            {mod.judul_materi}
                                                        </p>
                                                        {mod.deskripsi && (
                                                            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                                                                {mod.deskripsi}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="shrink-0 flex items-center gap-2">
                                                    {mod.durasi && (
                                                        <span className="text-[11px] text-slate-400 font-mono">
                                                            {mod.durasi}
                                                        </span>
                                                    )}
                                                    {mod.is_preview && !enrolled && (
                                                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                                            Pratinjau
                                                        </span>
                                                    )}
                                                    {canOpen ? (
                                                        <Link
                                                            href={`/kursus-saya/materi?course_id=${courseDetail.id}&lesson_id=${mod.id}`}
                                                            className="bg-[#0B1727] hover:bg-slate-800 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition"
                                                        >
                                                            Buka &rarr;
                                                        </Link>
                                                    ) : (
                                                        <span className="text-[11px] font-semibold text-slate-400">
                                                            Terkunci
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : enrolled && courseDetail.video_url ? (
                                <div className="p-4 bg-cyan-50/70 border border-cyan-200 rounded-xl flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold text-slate-900">
                                            Video Pembelajaran Utama: {courseDetail.nama_produk}
                                        </p>
                                        <p className="text-[11px] text-slate-600 mt-0.5">
                                            Tautan video YouTube siap diputar langsung di halaman belajar.
                                        </p>
                                    </div>
                                    <Link
                                        href={`/kursus-saya/materi?course_id=${courseDetail.id}`}
                                        className="bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-extrabold text-xs px-4 py-2 rounded-xl shrink-0 transition"
                                    >
                                        Putar Video &rarr;
                                    </Link>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-500">
                                    {enrolled
                                        ? 'Kursus ini telah aktif pada akun Anda.'
                                        : 'Aktifkan atau beli kursus ini untuk membuka akses penuh materi pembelajaran.'}
                                </p>
                            )}
                        </div>

                        {/* Manfaat */}
                        {learningPoints.length > 0 && (
                            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                                <h2 className="text-base font-bold text-slate-900 mb-3">
                                    Yang Akan Anda Pelajari
                                </h2>
                                <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                                    {learningPoints.map((point, idx) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <span className="text-cyan-600 font-bold mt-0.5">&#10003;</span>
                                            <span>{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Persyaratan */}
                        {courseDetail.persyaratan && (
                            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                                <h2 className="text-base font-bold text-slate-900 mb-2">
                                    Persyaratan &amp; Akses
                                </h2>
                                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                                    {courseDetail.persyaratan}
                                </p>
                            </div>
                        )}

                        {!hasCustomSections && courseDetail.deskripsi && (
                            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                                <h2 className="text-base font-bold text-slate-900 mb-2">
                                    Tentang Kursus Ini
                                </h2>
                                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                                    {courseDetail.deskripsi}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right Sidebar */}
                    <div className="lg:col-span-4 space-y-6">
                        {perks.length > 0 && (
                            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                                <h3 className="text-xs font-bold text-slate-900 mb-3">
                                    Yang Akan Anda Dapatkan
                                </h3>
                                <ul className="space-y-2 text-xs text-slate-600">
                                    {perks.map((perk, idx) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <span className="text-emerald-600 font-bold mt-0.5">&#10003;</span>
                                            <span>{perk}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                            <h3 className="text-xs font-bold text-slate-900 mb-2">
                                Butuh Bantuan Memilih Kursus?
                            </h3>
                            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                                Konsultasikan jalur belajar IoT, sistem tertanam, atau PLTS yang sesuai dengan kebutuhan tim Anda.
                            </p>
                            <Link
                                href="/kontak"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 hover:text-cyan-700"
                            >
                                <span>Hubungi Tim TECHNOVA</span>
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

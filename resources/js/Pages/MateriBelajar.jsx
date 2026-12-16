import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PortalLayout from '@/Layouts/PortalLayout';
import { extractYouTubeVideoId, getYouTubeEmbedUrl } from '@/utils/youtube';

export default function MateriBelajar({
    initialCourse = null,
    initialLessons = [],
    initialLessonId = null,
    hasCourseAccess = false,
}) {
    const [lessons] = useState(Array.isArray(initialLessons) ? initialLessons : []);
    const [activeLessonIndex, setActiveLessonIndex] = useState(() => {
        if (!Array.isArray(initialLessons) || initialLessons.length === 0) return 0;
        const found = initialLessons.findIndex((l) => l.id === initialLessonId);
        return found >= 0 ? found : 0;
    });
    const [youtubeModalOpen, setYoutubeModalOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const activeLesson = lessons[activeLessonIndex] || null;
    const currentVideoUrl = activeLesson?.konten_url || initialCourse?.video_url || '';
    const youtubeId = extractYouTubeVideoId(currentVideoUrl);
    const youtubeEmbedUrl = getYouTubeEmbedUrl(currentVideoUrl);

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3500);
    };

    const selectLesson = (idx) => {
        const target = lessons[idx];
        if (!target) return;
        if (target.is_locked) {
            showToast('Materi ini terkunci. Aktifkan kursus untuk membuka seluruh modul.');
            return;
        }
        setActiveLessonIndex(idx);
    };

    if (!initialCourse) {
        return (
            <PortalLayout activeMenu="kursus-saya">
                <Head title="Materi Belajar - TECHNOVA" />
                <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center max-w-2xl mx-auto mt-8">
                    <h1 className="text-xl font-extrabold text-slate-900 mb-2">Belum Ada Kursus Aktif</h1>
                    <p className="text-xs text-slate-500 mb-6">
                        Anda belum memiliki kursus terbuka atau materi belajar yang dipilih. Jelajahi katalog kursus TECHNOVA untuk mulai belajar.
                    </p>
                    <div className="flex justify-center gap-3">
                        <Link
                            href="/kursus"
                            className="bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-bold text-xs px-5 py-2.5 rounded-xl"
                        >
                            Jelajahi Katalog Kursus
                        </Link>
                        <Link
                            href="/kursus-saya"
                            className="bg-white border border-slate-200 text-slate-700 font-bold text-xs px-5 py-2.5 rounded-xl"
                        >
                            Kembali ke Kursus Saya
                        </Link>
                    </div>
                </div>
            </PortalLayout>
        );
    }

    const activeTitle = activeLesson?.judul_materi || initialCourse.nama_produk;
    const activeDescription = activeLesson?.deskripsi || initialCourse.deskripsi || '';

    return (
        <PortalLayout activeMenu="kursus-saya">
            <Head title={`${activeTitle} - TECHNOVA`} />

            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#061426] text-white px-5 py-3 rounded-xl shadow-xl border border-cyan-500/40 flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]" />
                    <span className="text-sm font-medium">{toastMessage}</span>
                </div>
            )}

            {/* External Link Modal */}
            {youtubeModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-red-500" />
                                Tautan Materi Video Eksternal
                            </h3>
                            <button
                                type="button"
                                onClick={() => setYoutubeModalOpen(false)}
                                className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="py-4">
                            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                                Video materi ini dapat dibuka langsung pada tautan sumber aslinya:
                            </p>
                            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs font-mono text-slate-700">
                                <span className="truncate">{currentVideoUrl || 'Tautan belum tersedia'}</span>
                                {currentVideoUrl && (
                                    <a
                                        href={currentVideoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-[#00F0FF] text-[#061426] font-bold text-[11px] px-3 py-1 rounded-lg hover:bg-cyan-300 ml-2 shrink-0"
                                    >
                                        Buka Video &rarr;
                                    </a>
                                )}
                            </div>
                        </div>
                        <div className="flex justify-end pt-3 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setYoutubeModalOpen(false)}
                                className="bg-[#0B1E34] text-white font-bold text-xs px-4 py-2 rounded-xl hover:bg-slate-800 cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Top Navigation Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs mb-4">
                <div className="flex items-center gap-2 text-slate-400 min-w-0">
                    <Link href="/kursus-saya" className="hover:text-cyan-600 transition font-medium shrink-0">
                        Kursus Saya
                    </Link>
                    <span>&rsaquo;</span>
                    <Link
                        href={`/kursus/${initialCourse.id}`}
                        className="text-slate-500 hover:text-cyan-600 font-medium truncate"
                    >
                        {initialCourse.nama_produk}
                    </Link>
                    <span>&rsaquo;</span>
                    <span className="text-slate-900 font-bold truncate">{activeTitle}</span>
                </div>

                <Link
                    href="/kursus-saya"
                    className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition shadow-2xs self-start sm:self-auto group shrink-0"
                >
                    <span className="group-hover:-translate-x-0.5 transition-transform">&larr;</span>
                    <span>Kembali ke Kursus Saya</span>
                </Link>
            </div>

            {/* Page Title & Badges */}
            <div className="mb-6">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="bg-[#E0F7FA] text-[#00838F] text-[10px] font-bold px-2.5 py-0.5 rounded-md tracking-wider uppercase border border-cyan-100">
                        {initialCourse.nama_produk}
                    </span>
                    <span className="bg-[#DEF7EC] text-[#0E9F6E] text-[10px] font-bold px-2.5 py-0.5 rounded-md tracking-wider uppercase border border-emerald-100">
                        {hasCourseAccess ? 'AKSES PENUH' : 'PRATINJAU'}
                    </span>
                    {activeLesson?.judul_modul && (
                        <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-0.5 rounded-md">
                            {activeLesson.judul_modul}
                        </span>
                    )}
                </div>
                <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0B1727] tracking-tight">
                    {activeTitle}
                </h1>
                {activeDescription && (
                    <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
                        {activeDescription}
                    </p>
                )}
            </div>

            {/* Main 12-Col Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT COLUMN: REAL YOUTUBE / CONTENT PLAYER */}
                <div className="lg:col-span-8 space-y-4">
                    <div className="relative bg-[#081526] rounded-2xl overflow-hidden shadow-lg border border-slate-800 aspect-video w-full flex flex-col justify-center">
                        {youtubeEmbedUrl ? (
                            <iframe
                                key={youtubeId}
                                src={youtubeEmbedUrl}
                                title={activeTitle}
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                            />
                        ) : currentVideoUrl ? (
                            <div className="p-8 text-center text-white flex flex-col items-center justify-center h-full space-y-4">
                                <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-cyan-500/20 text-[#00F0FF] border border-cyan-500/30">
                                    {activeLesson?.tipe || 'Materi Eksternal'}
                                </span>
                                <h2 className="text-lg sm:text-xl font-bold max-w-lg">{activeTitle}</h2>
                                <p className="text-xs text-slate-300 max-w-md break-all font-mono">
                                    {currentVideoUrl}
                                </p>
                                <a
                                    href={currentVideoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-extrabold text-xs px-5 py-2.5 rounded-xl transition"
                                >
                                    <span>Buka Tautan Materi</span>
                                    <span>&rarr;</span>
                                </a>
                            </div>
                        ) : (
                            <div className="p-8 text-center text-slate-300 flex flex-col items-center justify-center h-full space-y-2">
                                <h2 className="text-base font-bold text-white">{activeTitle}</h2>
                                <p className="text-xs text-slate-400 max-w-md">
                                    Tautan video YouTube atau berkas materi belum tersedia untuk sesi ini.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Bar Actions under Player */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-slate-600">
                            <span className="font-bold text-slate-900">Materi aktif:</span>{' '}
                            {activeTitle}
                            {activeLesson?.durasi ? ` (${activeLesson.durasi})` : ''}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {currentVideoUrl && (
                                <a
                                    href={currentVideoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3.5 py-2 rounded-xl transition"
                                >
                                    <span>Tonton di YouTube</span>
                                    <span>&rarr;</span>
                                </a>
                            )}
                            {initialCourse.pdf_download_url && (
                                <a
                                    href={initialCourse.pdf_download_url}
                                    className="inline-flex items-center gap-1.5 bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] text-xs font-bold px-3.5 py-2 rounded-xl transition"
                                >
                                    <span>Unduh Modul PDF</span>
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: PLAYLIST & CONTROLS */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-[10px] font-extrabold text-[#00838F] bg-[#E0F7FA] px-2.5 py-0.5 rounded-md uppercase tracking-wider border border-cyan-100">
                                Daftar Materi ({lessons.length})
                            </span>
                            {currentVideoUrl && (
                                <button
                                    type="button"
                                    onClick={() => setYoutubeModalOpen(true)}
                                    className="text-[11px] font-bold text-cyan-700 hover:underline cursor-pointer"
                                >
                                    Salin tautan video
                                </button>
                            )}
                        </div>

                        {activeLesson && (
                            <div className="bg-[#EAF6F8] rounded-xl p-3.5 border border-cyan-200/70 flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-[#00F0FF] text-[#061426] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                                    <svg className="w-3.5 h-3.5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M8 5v14l11-7z" />
                                    </svg>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-xs font-bold text-slate-900 leading-snug">
                                        {activeLesson.judul_materi}
                                    </h3>
                                    {activeLesson.judul_modul && (
                                        <span className="text-[11px] text-slate-500 block mt-0.5">
                                            {activeLesson.judul_modul}
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                            {lessons.length > 0 ? (
                                lessons.map((item, idx) => (
                                    <button
                                        type="button"
                                        key={`${item.id}-${idx}`}
                                        onClick={() => selectLesson(idx)}
                                        className={`w-full text-left flex items-center justify-between text-xs py-2 px-2.5 rounded-lg transition cursor-pointer ${
                                            idx === activeLessonIndex
                                                ? 'bg-cyan-50 text-cyan-800 font-bold'
                                                : item.is_locked
                                                    ? 'text-slate-400 cursor-not-allowed'
                                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span className="flex items-center gap-2 min-w-0">
                                            <span className="w-5 text-center text-slate-400 font-bold text-[10px]">
                                                {String(item.urutan || idx + 1).padStart(2, '0')}
                                            </span>
                                            <span className="truncate">{item.judul_materi}</span>
                                        </span>
                                        <span className="text-[10px] font-medium shrink-0 ml-2">
                                            {item.is_locked ? 'Terkunci' : (item.durasi || 'Video')}
                                        </span>
                                    </button>
                                ))
                            ) : (
                                <p className="text-xs text-slate-500 py-2">
                                    Belum ada daftar modul tambahan pada kursus ini.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => activeLessonIndex > 0 && selectLesson(activeLessonIndex - 1)}
                            disabled={activeLessonIndex <= 0}
                            className="flex-1 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                            <span>&lsaquo;</span>
                            <span>Sebelumnya</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => activeLessonIndex < lessons.length - 1 && selectLesson(activeLessonIndex + 1)}
                            disabled={activeLessonIndex >= lessons.length - 1}
                            className="flex-1 bg-[#0B1E34] hover:bg-[#122C4A] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                            <span>Berikutnya</span>
                            <span>&rsaquo;</span>
                        </button>
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}

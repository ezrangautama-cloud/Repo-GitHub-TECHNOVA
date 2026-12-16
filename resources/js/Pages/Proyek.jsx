import React, { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import HardwareIllustration from '@/Components/HardwareIllustration';
import FilterDropdown from '@/Components/FilterDropdown';
import { formatLevelLabel } from '@/utils/formatLevel';
import { CATALOG_SORT_OPTIONS, formatPriceLabel, parseNumericPrice, sortCatalogItems } from '@/utils/catalogSort';

const FALLBACK_PROJECTS = [
    {
        id: 1,
        nama: 'Panduan Sensor Dasar',
        tingkat: 'Pemula',
        hargaNum: 0,
        harga: 'Gratis',
        meta: 'RANGKAIAN + KODE CONTOH',
        deskripsi: 'Mulai praktik sensor dengan langkah yang mudah diikuti: kenali pin, rangkai komponen, lalu amati hasil pembacaan pertama Anda.',
        createdAt: null,
        href: '/proyek/1',
    },
    {
        id: 2,
        nama: 'Pemantauan Lingkungan ESP32',
        tingkat: 'Menengah',
        hargaNum: 99000,
        harga: 'Rp 99.000',
        meta: 'IOT · SENSOR · WI-FI · DASBOR',
        deskripsi: 'Pelajari alur pemantauan lingkungan berbasis ESP32, dari kebutuhan pengukuran dan integrasi sensor hingga penyajian data pada dasbor.',
        createdAt: null,
        href: '/proyek/2',
    },
    {
        id: 3,
        nama: 'Digitalisasi Modul Praktikum Lab Instrumentasi',
        tingkat: 'Lanjutan',
        hargaNum: 199000,
        harga: 'Rp 199.000',
        meta: 'DAQ · LABVIEW · PYTHON · MODBUS RS485',
        deskripsi: 'Perancangan jobsheet interaktif dan modul data acquisition untuk laboratorium teknik elektro dan fisika instrumen.',
        createdAt: null,
        href: '/proyek/3',
    },
];

export default function Proyek({ initialProjects = null }) {
    const [selectedLevel, setSelectedLevel] = useState('Semua proyek');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('latest');

    const mapProjectData = (item, idx) => {
        const hargaNum = parseNumericPrice(item.harga);
        const localizedLevel = formatLevelLabel(item.level || item.tingkat, 'Pemula');

        return {
            id: item.id || idx + 1,
            nama: item.nama_produk || item.nama,
            tingkat: localizedLevel,
            hargaNum,
            harga: formatPriceLabel(hargaNum),
            meta: (item.format || item.meta || 'DOKUMENTASI + KODE').toUpperCase(),
            deskripsi: item.deskripsi || '',
            thumbnail: item.thumbnail_url || null,
            isUnlocked: Boolean(item.is_unlocked),
            createdAt: item.created_at || null,
            href: `/proyek/${item.id || idx + 1}`,
        };
    };

    const [projects, setProjects] = useState(() => {
        if (Array.isArray(initialProjects) && initialProjects.length > 0) {
            return initialProjects.map(mapProjectData);
        }
        return FALLBACK_PROJECTS;
    });

    useEffect(() => {
        const params = new URLSearchParams();
        if (searchQuery) params.set('q', searchQuery);
        if (selectedLevel !== 'Semua proyek') params.set('level', selectedLevel);
        if (sortBy) params.set('sort', sortBy);

        fetch(`/api/projects?${params.toString()}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (Array.isArray(json?.data)) {
                    setProjects(json.data.map(mapProjectData));
                }
            })
            .catch(() => {});
    }, [searchQuery, selectedLevel, sortBy]);

    const filteredProjects = sortCatalogItems(
        projects.filter((item) => {
            const matchesSearch =
                item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.meta.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.deskripsi.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesLevel =
                selectedLevel === 'Semua proyek' ||
                item.tingkat.toLowerCase().includes(selectedLevel.toLowerCase());
            return matchesSearch && matchesLevel;
        }),
        sortBy
    );

    const workflowSteps = [
        { num: '01', title: 'Rumuskan masalah' },
        { num: '02', title: 'Siapkan instrumentasi sistem' },
        { num: '03', title: 'Validasi hasil' },
        { num: '04', title: 'Dokumentasikan serah terima' },
    ];

    return (
        <div className="font-sans antialiased bg-[#F8FAFC] text-slate-900 min-h-screen flex flex-col selection:bg-cyan-500 selection:text-white">
            <Head title="Katalog Proyek Teknik - TECHNOVA" />

            <Navbar active="proyek" />

            {/* ===================== HERO SECTION ===================== */}
            <section className="bg-[#061426] text-white pt-16 pb-20 px-6 border-b border-slate-800 relative overflow-hidden">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-7">
                        <span className="text-[11px] font-bold tracking-wider text-[#00F0FF] uppercase block mb-3">
                            KATALOG PROYEK REKAYASA
                        </span>
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight mb-4">
                            Keputusan teknik yang transparan
                        </h1>
                        <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed mb-8">
                            Akses proyek praktik gratis maupun berbayar lengkap dengan rangkaian, kode sumber, dan dokumentasi terstruktur.
                        </p>

                        <div className="flex flex-wrap items-center gap-3">
                            <a
                                href="#proyek"
                                className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-[#061426] font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-xs"
                            >
                                <span>Jelajahi proyek</span>
                                <span>&rarr;</span>
                            </a>
                            <Link
                                href="/kontak"
                                className="inline-flex items-center gap-2 bg-transparent hover:bg-cyan-950/40 text-[#00F0FF] border border-cyan-500/50 font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-xs"
                            >
                                <span>Hubungi TECHNOVA</span>
                                <span>&rarr;</span>
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-5 flex justify-center lg:justify-end">
                        <HardwareIllustration />
                    </div>
                </div>
            </section>

            {/* ===================== PROJECTS CATALOG ===================== */}
            <section id="proyek" className="py-14 px-6 max-w-7xl mx-auto w-full flex-1">
                <div className="mb-8">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        KATALOG PROYEK
                    </span>
                    <h2 className="text-2xl lg:text-3xl font-extrabold text-[#0B1727] tracking-tight">
                        Sistem yang dirancang sesuai batasan nyata
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                        Tinjau tingkat kesulitan, cakupan berkas, dan harga sebelum mengakses proyek.
                    </p>
                </div>

                {/* Filter, Search, and Sort Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
                    <div className="flex flex-wrap items-center gap-2">
                        {['Semua proyek', 'Pemula', 'Menengah', 'Lanjutan'].map((lvl) => {
                            const isActive = selectedLevel === lvl;
                            return (
                                <button
                                    key={lvl}
                                    onClick={() => setSelectedLevel(lvl)}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                                        isActive
                                            ? 'bg-[#0B1727] text-white shadow-xs font-bold'
                                            : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                                    }`}
                                >
                                    {lvl}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <div className="relative w-full sm:w-60">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </span>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari proyek..."
                                className="w-full pl-9 pr-3.5 py-2 bg-white text-xs text-slate-800 placeholder-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400/40 shadow-xs"
                            />
                        </div>

                        <FilterDropdown
                            value={sortBy}
                            onChange={setSortBy}
                            options={CATALOG_SORT_OPTIONS}
                            className="shrink-0 min-w-[190px]"
                        />
                    </div>
                </div>

                {/* White Catalog Cards Grid (matching Kursus & Produk Digital) */}
                {filteredProjects.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {filteredProjects.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-slate-300 hover:shadow-md transition group"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase ${
                                            item.tingkat === 'Menengah'
                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                                : item.tingkat === 'Lanjutan'
                                                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                                                    : 'bg-slate-100 text-slate-600 border border-slate-200/60'
                                        }`}>
                                            {item.tingkat}
                                        </span>
                                        <span className={`text-xs font-bold ${item.hargaNum <= 0 ? 'text-emerald-600' : 'text-slate-500'}`}>
                                            {item.harga}
                                        </span>
                                    </div>

                                    <h3 className="text-base font-bold text-slate-900 group-hover:text-cyan-700 transition leading-snug">
                                        {item.nama}
                                    </h3>

                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mt-1.5 font-mono">
                                        {item.meta}
                                    </span>

                                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed font-normal">
                                        {item.deskripsi}
                                    </p>
                                </div>

                                <div className="mt-6 pt-4 border-t border-slate-100">
                                    <Link
                                        href={item.href}
                                        className="w-full flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-cyan-600 transition"
                                    >
                                        <span>Lihat proyek</span>
                                        <svg
                                            className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.2"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                        </svg>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center">
                        <p className="text-sm font-bold text-slate-800 mb-1">Tidak ada proyek yang sesuai.</p>
                        <p className="text-xs text-slate-500">Coba ubah kata kunci pencarian atau pilih tingkat kesulitan lain.</p>
                    </div>
                )}
            </section>

            {/* ===================== CYAN WORKFLOW BANNER ===================== */}
            <div className="bg-[#00F0FF] py-4 px-6 border-t border-cyan-400">
                <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-bold text-[#061426]">
                    {workflowSteps.map((step) => (
                        <div key={step.num} className="flex items-center gap-2">
                            <span className="text-[#061426] font-black">{step.num}</span>
                            <span>{step.title}</span>
                        </div>
                    ))}
                </div>
            </div>

            <Footer />
        </div>
    );
}

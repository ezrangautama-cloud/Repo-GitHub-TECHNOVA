import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

const TYPE_META = {
    kursus: {
        label: 'Kursus',
        backHref: '/admin/kursus',
        defaultFormat: 'Video + Project',
        activeMenu: 'kursus',
    },
    'produk-digital': {
        label: 'Produk Digital',
        backHref: '/admin/produk-digital',
        defaultFormat: 'PDF + Code (ZIP)',
        activeMenu: 'produk-digital',
    },
    proyek: {
        label: 'Proyek',
        backHref: '/admin/proyek',
        defaultFormat: 'Dokumentasi + Kode (ZIP)',
        activeMenu: 'proyek',
    },
};

const EMPTY_MATERI = () => ({
    id: null,
    judul_modul: '',
    judul_materi: '',
    deskripsi: '',
    tipe: 'video',
    konten_url: '',
    durasi: '',
    is_preview: false,
});

export default function TambahProduk({ type = 'produk-digital', product = null }) {
    const { errors } = usePage().props;
    const isEdit = Boolean(product?.id);
    const meta = TYPE_META[type] || TYPE_META['produk-digital'];

    const [form, setForm] = useState({
        nama: product?.nama || '',
        tingkat: product?.tingkat || 'Pemula',
        format: product?.format || meta.defaultFormat,
        harga: product?.harga !== undefined && product?.harga !== null ? String(product.harga) : '',
        deskripsi: product?.deskripsi || '',
        persyaratan: product?.persyaratan || '',
        thumbnail_url: product?.thumbnail_url || '',
        youtube_url: type === 'kursus' ? (product?.file_url || '') : '',
    });

    const [manfaatList, setManfaatList] = useState(
        Array.isArray(product?.manfaat) && product.manfaat.length > 0 ? product.manfaat : ['']
    );
    const [didapatkanList, setDidapatkanList] = useState(
        Array.isArray(product?.yang_didapatkan) && product.yang_didapatkan.length > 0
            ? product.yang_didapatkan
            : ['']
    );
    const [materis, setMateris] = useState(
        Array.isArray(product?.materis) && product.materis.length > 0
            ? product.materis.map((m) => ({
                  id: m.id ?? null,
                  judul_modul: m.judul_modul || '',
                  judul_materi: m.judul_materi || '',
                  deskripsi: m.deskripsi || '',
                  tipe: m.tipe || (type === 'kursus' ? 'video' : 'document'),
                  konten_url: m.konten_url || '',
                  durasi: m.durasi || '',
                  is_preview: Boolean(m.is_preview),
              }))
            : []
    );

    const [gambarFile, setGambarFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(product?.thumbnail_url || null);
    const [removeThumbnail, setRemoveThumbnail] = useState(false);

    const [produkFile, setProdukFile] = useState(null);
    const [removeProdukFile, setRemoveProdukFile] = useState(false);

    const [pdfFile, setPdfFile] = useState(null);
    const [removePdf, setRemovePdf] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleFieldChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setGambarFile(file);
        setRemoveThumbnail(false);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleListItemChange = (setter, index, value) => {
        setter((prev) => prev.map((item, idx) => (idx === index ? value : item)));
    };

    const handleAddListItem = (setter) => {
        setter((prev) => [...prev, '']);
    };

    const handleRemoveListItem = (setter, index) => {
        setter((prev) => (prev.length <= 1 ? [''] : prev.filter((_, idx) => idx !== index)));
    };

    const handleMateriChange = (index, field, value) => {
        setMateris((prev) =>
            prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
        );
    };

    const handleAddMateri = () => {
        setMateris((prev) => [
            ...prev,
            {
                ...EMPTY_MATERI(),
                tipe: type === 'kursus' ? 'video' : 'document',
            },
        ]);
    };

    const handleRemoveMateri = (index) => {
        setMateris((prev) => prev.filter((_, idx) => idx !== index));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitting(true);

        const cleanedManfaat = manfaatList.map((item) => item.trim()).filter(Boolean);
        const cleanedDidapatkan = didapatkanList.map((item) => item.trim()).filter(Boolean);
        const cleanedMateris = materis
            .filter((m) => m.judul_materi.trim() !== '' || m.konten_url.trim() !== '')
            .map((m, idx) => ({
                id: m.id || null,
                judul_modul: m.judul_modul.trim(),
                judul_materi: m.judul_materi.trim() || `Materi ${idx + 1}`,
                deskripsi: m.deskripsi.trim(),
                tipe: m.tipe || 'video',
                konten_url: m.konten_url.trim(),
                durasi: m.durasi.trim(),
                urutan: idx + 1,
                is_preview: Boolean(m.is_preview),
            }));

        const payload = {
            type,
            nama: form.nama,
            tingkat: form.tingkat,
            format: form.format,
            harga: form.harga,
            deskripsi: form.deskripsi,
            persyaratan: form.persyaratan,
            manfaat: JSON.stringify(cleanedManfaat),
            yang_didapatkan: JSON.stringify(cleanedDidapatkan),
            materis: JSON.stringify(cleanedMateris),
            thumbnail_url: removeThumbnail ? '' : form.thumbnail_url,
            remove_thumbnail: removeThumbnail ? '1' : '0',
            remove_pdf: removePdf ? '1' : '0',
            remove_produk_file: removeProdukFile ? '1' : '0',
        };

        if (type === 'kursus') {
            payload.youtube_url = form.youtube_url;
        }
        if (gambarFile) {
            payload.gambar_file = gambarFile;
        }
        if (produkFile) {
            payload.produk_file = produkFile;
        }
        if (pdfFile) {
            payload.pdf_file = pdfFile;
        }

        const actionUrl = isEdit
            ? `/admin/produk/${product.id}/update`
            : '/admin/produk/simpan';

        router.post(actionUrl, payload, {
            forceFormData: true,
            preserveScroll: true,
            onFinish: () => setSubmitting(false),
        });
    };

    const errorEntries = errors ? Object.entries(errors) : [];

    return (
        <AdminLayout
            activeMenu={meta.activeMenu}
            title={`${isEdit ? 'Edit' : 'Tambah'} ${meta.label}`}
        >
            <Head title={`${isEdit ? 'Edit' : 'Tambah'} ${meta.label} - TECHNOVA Admin`} />

            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <Link
                        href={meta.backHref}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-cyan-700 transition mb-1.5"
                    >
                        <span>&larr;</span>
                        <span>Kembali ke Pengelolaan {meta.label}</span>
                    </Link>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                        {isEdit ? `Edit ${meta.label}` : `Tambah ${meta.label} Baru`}
                    </h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Lengkapi seluruh data database termasuk deskripsi, manfaat, yang didapatkan, persyaratan, media/YouTube, dan kurikulum materi.
                    </p>
                </div>
            </div>

            {errorEntries.length > 0 && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 text-xs text-red-700 space-y-1">
                    <p className="font-bold">Periksa kembali data yang dimasukkan:</p>
                    <ul className="list-disc pl-5 space-y-0.5">
                        {errorEntries.map(([key, msg]) => (
                            <li key={key}>{msg}</li>
                        ))}
                    </ul>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* 1. Informasi Utama */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                    <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-3">
                        1. Informasi Utama ({meta.label})
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Nama {meta.label} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={form.nama}
                                onChange={(e) => handleFieldChange('nama', e.target.value)}
                                placeholder={`Contoh: ${
                                    type === 'kursus'
                                        ? 'Fundamental IoT dengan ESP32 & MQTT'
                                        : type === 'proyek'
                                            ? 'Smart Solar Monitoring System'
                                            : 'Template PCB ESP32 Industrial'
                                }`}
                                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Tingkatan (Level)
                            </label>
                            <select
                                value={form.tingkat}
                                onChange={(e) => handleFieldChange('tingkat', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            >
                                <option value="Pemula">Pemula</option>
                                <option value="Menengah">Menengah</option>
                                <option value="Lanjutan">Lanjutan</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Format Paket / Pembelajaran
                            </label>
                            <input
                                type="text"
                                value={form.format}
                                onChange={(e) => handleFieldChange('format', e.target.value)}
                                placeholder={meta.defaultFormat}
                                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Harga (Rp) — Isi 0 untuk Gratis
                            </label>
                            <input
                                type="text"
                                value={form.harga}
                                onChange={(e) => handleFieldChange('harga', e.target.value)}
                                placeholder="0 atau 149000"
                                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Deskripsi Lengkap
                            </label>
                            <textarea
                                rows={4}
                                value={form.deskripsi}
                                onChange={(e) => handleFieldChange('deskripsi', e.target.value)}
                                placeholder={`Jelaskan ringkasan, konteks teknis, dan fokus utama ${meta.label.toLowerCase()} ini...`}
                                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />
                        </div>
                    </div>
                </div>

                {/* 2. Detail Konten DB: Manfaat, Yang Didapatkan, Persyaratan */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
                    <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-3">
                        2. Detail Pembelajaran, Manfaat &amp; Persyaratan
                    </h2>

                    {/* Yang Didapatkan */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-bold text-slate-700">
                                Yang Akan Didapatkan Pengguna (yang_didapatkan)
                            </label>
                            <button
                                type="button"
                                onClick={() => handleAddListItem(setDidapatkanList)}
                                className="text-[11px] font-bold text-cyan-700 hover:text-cyan-900 bg-cyan-50 px-2.5 py-1 rounded-lg cursor-pointer"
                            >
                                + Tambah Item
                            </button>
                        </div>
                        <div className="space-y-2">
                            {didapatkanList.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={item}
                                        onChange={(e) =>
                                            handleListItemChange(setDidapatkanList, idx, e.target.value)
                                        }
                                        placeholder={`Item #${idx + 1} (contoh: Source code proyek & skematik PDF)`}
                                        className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveListItem(setDidapatkanList, idx)}
                                        className="text-xs text-red-600 hover:bg-red-50 px-2.5 py-2 rounded-lg font-bold cursor-pointer"
                                        title="Hapus baris"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Manfaat */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-bold text-slate-700">
                                Manfaat / Poin Pembelajaran (manfaat)
                            </label>
                            <button
                                type="button"
                                onClick={() => handleAddListItem(setManfaatList)}
                                className="text-[11px] font-bold text-cyan-700 hover:text-cyan-900 bg-cyan-50 px-2.5 py-1 rounded-lg cursor-pointer"
                            >
                                + Tambah Manfaat
                            </button>
                        </div>
                        <div className="space-y-2">
                            {manfaatList.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={item}
                                        onChange={(e) =>
                                            handleListItemChange(setManfaatList, idx, e.target.value)
                                        }
                                        placeholder={`Manfaat #${idx + 1} (contoh: Memahami arsitektur komunikasi MQTT pada IoT)`}
                                        className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveListItem(setManfaatList, idx)}
                                        className="text-xs text-red-600 hover:bg-red-50 px-2.5 py-2 rounded-lg font-bold cursor-pointer"
                                        title="Hapus baris"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Persyaratan */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Persyaratan &amp; Akses (persyaratan)
                        </label>
                        <textarea
                            rows={3}
                            value={form.persyaratan}
                            onChange={(e) => handleFieldChange('persyaratan', e.target.value)}
                            placeholder="Contoh: Laptop dengan browser atau Arduino IDE, tidak wajib memiliki board fisik di tahap awal."
                            className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                        />
                    </div>
                </div>

                {/* 3. Media, Thumbnail, YouTube Link & Lampiran File */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
                    <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-3">
                        3. Thumbnail, Video YouTube &amp; Berkas Lampiran
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Thumbnail */}
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-700">
                                Gambar / Thumbnail (Upload)
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={form.thumbnail_url}
                                onChange={(e) => {
                                    handleFieldChange('thumbnail_url', e.target.value);
                                    setRemoveThumbnail(false);
                                }}
                                placeholder="Atau tempel URL gambar /uploads/..."
                                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />
                            {imagePreview && !removeThumbnail && (
                                <div className="mt-2 flex items-center gap-3">
                                    <img
                                        src={imagePreview}
                                        alt="Preview thumbnail"
                                        className="w-24 h-16 object-cover rounded-lg border border-slate-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setGambarFile(null);
                                            setImagePreview(null);
                                            setRemoveThumbnail(true);
                                            handleFieldChange('thumbnail_url', '');
                                        }}
                                        className="text-xs text-red-600 hover:underline font-semibold cursor-pointer"
                                    >
                                        Hapus thumbnail
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* YouTube Link OR Digital Product/Project ZIP */}
                        {type === 'kursus' ? (
                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-slate-700">
                                    Link Video YouTube Utama Kursus (file_url)
                                </label>
                                <input
                                    type="url"
                                    value={form.youtube_url}
                                    onChange={(e) => handleFieldChange('youtube_url', e.target.value)}
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                />
                                <p className="text-[11px] text-slate-500">
                                    Mendukung tautan youtube.com/watch?v=..., youtu.be/..., atau /embed/... Video akan langsung diputar pada halaman belajar setelah user memiliki akses.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-slate-700">
                                    Berkas Utama {meta.label} (ZIP, PDF, SLX, RAR)
                                </label>
                                <input
                                    type="file"
                                    accept=".pdf,.zip,.rar,.slx,.doc,.docx,.csv,.txt"
                                    onChange={(e) => {
                                        setProdukFile(e.target.files?.[0] || null);
                                        setRemoveProdukFile(false);
                                    }}
                                    className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                                />
                                {product?.file_url && !removeProdukFile && (
                                    <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px]">
                                        <span className="truncate text-slate-600 font-mono">
                                            Tersimpan: {product.file_url}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setProdukFile(null);
                                                setRemoveProdukFile(true);
                                            }}
                                            className="text-red-600 font-bold ml-2 shrink-0 cursor-pointer"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Lampiran PDF Tambahan (tersedia untuk semua tipe) */}
                        <div className="md:col-span-2 space-y-2 pt-2 border-t border-slate-100">
                            <label className="block text-xs font-bold text-slate-700">
                                Lampiran Modul PDF Privat (pdf_url — opsional, dapat diunduh pembeli)
                            </label>
                            <input
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={(e) => {
                                    setPdfFile(e.target.files?.[0] || null);
                                    setRemovePdf(false);
                                }}
                                className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                            />
                            {product?.pdf_url && !removePdf && (
                                <div className="flex items-center gap-3 text-xs mt-1">
                                    <a
                                        href={product.pdf_url}
                                        className="text-cyan-700 font-bold hover:underline"
                                    >
                                        Unduh / Cek PDF Saat Ini
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPdfFile(null);
                                            setRemovePdf(true);
                                        }}
                                        className="text-red-600 font-bold cursor-pointer"
                                    >
                                        Hapus PDF
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 4. Kurikulum & Daftar Materi (produk_materis) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                            <h2 className="text-sm font-extrabold text-slate-900">
                                4. Daftar Materi / Modul ({materis.length} Item)
                            </h2>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                                Tambahkan bab/episode video YouTube atau modul dokumentasi di sini agar tampil terstruktur di halaman detail &amp; ruang belajar.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleAddMateri}
                            className="bg-[#0B1727] hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition cursor-pointer shrink-0"
                        >
                            + Tambah Materi / Modul
                        </button>
                    </div>

                    {materis.length === 0 ? (
                        <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
                            Belum ada daftar materi per bab.{' '}
                            {type === 'kursus'
                                ? 'Jika Link Video YouTube Utama diisi, video tetap bisa diputar otomatis di ruang belajar.'
                                : 'Klik "+ Tambah Materi / Modul" jika ingin merinci modul atau tautan materi tambahan.'}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {materis.map((materi, idx) => (
                                <div
                                    key={idx}
                                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-extrabold text-slate-800">
                                            Materi #{idx + 1}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveMateri(idx)}
                                            className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                                        >
                                            Hapus Materi
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                                Judul Modul / Bagian
                                            </label>
                                            <input
                                                type="text"
                                                value={materi.judul_modul}
                                                onChange={(e) =>
                                                    handleMateriChange(idx, 'judul_modul', e.target.value)
                                                }
                                                placeholder="Contoh: Modul 1 - Pengenalan"
                                                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                                Judul Materi <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={materi.judul_materi}
                                                onChange={(e) =>
                                                    handleMateriChange(idx, 'judul_materi', e.target.value)
                                                }
                                                placeholder="Contoh: Instalasi ESP32 & Pembacaan Sensor"
                                                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                                Tipe Konten
                                            </label>
                                            <select
                                                value={materi.tipe}
                                                onChange={(e) =>
                                                    handleMateriChange(idx, 'tipe', e.target.value)
                                                }
                                                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                            >
                                                <option value="video">Video (YouTube / Link)</option>
                                                <option value="pdf">Dokumen PDF</option>
                                                <option value="code">Kode Sumber / Repository</option>
                                                <option value="document">Dokumen / Artikel</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                                Durasi / Keterangan Singkat
                                            </label>
                                            <input
                                                type="text"
                                                value={materi.durasi}
                                                onChange={(e) =>
                                                    handleMateriChange(idx, 'durasi', e.target.value)
                                                }
                                                placeholder="Contoh: 12:40 atau 15 menit"
                                                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                            />
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                                Tautan Konten / Link YouTube Materi (konten_url)
                                            </label>
                                            <input
                                                type="text"
                                                value={materi.konten_url}
                                                onChange={(e) =>
                                                    handleMateriChange(idx, 'konten_url', e.target.value)
                                                }
                                                placeholder="https://www.youtube.com/watch?v=..."
                                                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                            />
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                                Deskripsi Materi
                                            </label>
                                            <textarea
                                                rows={2}
                                                value={materi.deskripsi}
                                                onChange={(e) =>
                                                    handleMateriChange(idx, 'deskripsi', e.target.value)
                                                }
                                                placeholder="Ringkasan yang dibahas dalam materi ini..."
                                                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                            />
                                        </div>

                                        <div className="md:col-span-2 flex items-center gap-2 pt-1">
                                            <input
                                                id={`preview-${idx}`}
                                                type="checkbox"
                                                checked={Boolean(materi.is_preview)}
                                                onChange={(e) =>
                                                    handleMateriChange(idx, 'is_preview', e.target.checked)
                                                }
                                                className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
                                            />
                                            <label
                                                htmlFor={`preview-${idx}`}
                                                className="text-xs font-medium text-slate-700 cursor-pointer"
                                            >
                                                Jadikan pratinjau gratis (bisa dibuka sebelum membeli)
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">
                    <Link
                        href={meta.backHref}
                        className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                    >
                        Batal
                    </Link>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="bg-[#00F0FF] hover:bg-cyan-300 disabled:opacity-60 text-[#061426] font-extrabold text-xs px-6 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
                    >
                        {submitting
                            ? 'Menyimpan...'
                            : isEdit
                                ? `Simpan Perubahan ${meta.label}`
                                : `Simpan ${meta.label}`}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}

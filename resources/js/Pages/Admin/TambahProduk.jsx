import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FilterDropdown from '@/Components/FilterDropdown';

const TYPE_META = {
    kursus: {
        label: 'Kursus',
        addTitle: 'Tambah Kursus Baru',
        editTitle: 'Edit Kursus',
        addSubtitle: 'Tambahkan kursus baru ke katalog pembelajaran TECHNOVA.',
        editSubtitle: 'Perbarui detail, harga, dan lampiran PDF kursus.',
        backHref: '/admin/kursus',
        backLabel: 'Kembali ke Pengelolaan Kursus',
        namePlaceholder: 'contoh: Dasar Instrumentasi Industri',
        defaultFormat: 'Video + Project',
        formatPlaceholder: 'contoh: Video + PDF',
        pricePlaceholder: '149000',
    },
    'produk-digital': {
        label: 'Produk Digital',
        addTitle: 'Tambah Produk Digital Baru',
        editTitle: 'Edit Produk Digital',
        addSubtitle: 'Tambahkan modul, template, jobsheet, atau file digital ke katalog TECHNOVA.',
        editSubtitle: 'Perbarui detail, file unduhan, dan lampiran PDF produk digital.',
        backHref: '/admin/produk-digital',
        backLabel: 'Kembali ke Produk Digital',
        namePlaceholder: 'contoh: Modul Praktikum IoT ESP32',
        defaultFormat: 'PDF + Code (ZIP)',
        formatPlaceholder: 'contoh: PDF + Code (ZIP)',
        pricePlaceholder: '49000',
    },
    proyek: {
        label: 'Proyek',
        addTitle: 'Tambah Proyek Baru',
        editTitle: 'Edit Proyek',
        addSubtitle: 'Tambahkan proyek rekayasa atau portofolio baru ke katalog TECHNOVA.',
        editSubtitle: 'Perbarui rincian proyek pada katalog TECHNOVA.',
        backHref: '/admin/proyek',
        backLabel: 'Kembali ke Pengelolaan Proyek',
        namePlaceholder: 'contoh: Otomasi Saluran Irigasi IoT',
        defaultFormat: 'IoT • Sensor • Dasbor',
        formatPlaceholder: 'contoh: IoT • Sensor • Dasbor',
        pricePlaceholder: '149000',
    },
};

export default function TambahProduk({ type = 'produk-digital', product = null }) {
    const isEdit = Boolean(product);
    const meta = TYPE_META[type] || TYPE_META['produk-digital'];
    const pageTitle = isEdit ? meta.editTitle : meta.addTitle;
    const subtitle = isEdit ? meta.editSubtitle : meta.addSubtitle;
    const [imagePreview, setImagePreview] = useState(product?.thumbnail_url || null);

    const { data, setData, post, processing, errors } = useForm({
        type,
        nama: product?.nama || '',
        tingkat: product?.tingkat || 'Pemula',
        format: product?.format || meta.defaultFormat,
        harga: product?.harga || '',
        deskripsi: product?.deskripsi || '',
        gambar_file: null,
        produk_file: null,
        pdf_file: null,
        youtube_url: type === 'kursus' ? (product?.file_url || '') : '',
        remove_pdf: false,
    });

    const handleImageChange = (e) => {
        const file = e.target.files?.[0] || null;
        setData('gambar_file', file);
        setImagePreview(file ? URL.createObjectURL(file) : (product?.thumbnail_url || null));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const targetUrl = isEdit ? `/admin/produk/${product.id}/update` : '/admin/produk/simpan';
        post(targetUrl, {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout activeMenu={type} pageTitle={pageTitle}>
            <Head title={`${pageTitle} - TECHNOVA`} />

            <div className="max-w-3xl mx-auto">
                {/* Back Link & Header */}
                <div className="mb-6">
                    <Link
                        href={meta.backHref}
                        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#0B1727] transition mb-3"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                        <span>{meta.backLabel}</span>
                    </Link>

                    <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0B1727] tracking-tight">
                        {pageTitle}
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        {subtitle}
                    </p>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/60">
                        <h2 className="text-sm font-bold text-slate-800">
                            Informasi {meta.label}
                        </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Nama {meta.label} <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.nama}
                                onChange={(e) => setData('nama', e.target.value)}
                                required
                                placeholder={meta.namePlaceholder}
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                            />
                            {errors.nama && <p className="text-xs text-rose-600 mt-1">{errors.nama}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Tingkatan {meta.label}
                                </label>
                                <FilterDropdown
                                    value={data.tingkat}
                                    onChange={(val) => setData('tingkat', val)}
                                    options={[
                                        { value: 'Pemula', label: 'Pemula' },
                                        { value: 'Menengah', label: 'Menengah' },
                                        { value: 'Lanjut', label: 'Lanjut' },
                                    ]}
                                    className="w-full"
                                />
                                {errors.tingkat && <p className="text-xs text-rose-600 mt-1">{errors.tingkat}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Harga (Rp)
                                </label>
                                <input
                                    type="text"
                                    value={data.harga}
                                    onChange={(e) => setData('harga', e.target.value)}
                                    placeholder={meta.pricePlaceholder}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                />
                                <p className="text-[11px] text-slate-400 mt-1">Isi 0 atau kosongkan jika gratis.</p>
                                {errors.harga && <p className="text-xs text-rose-600 mt-1">{errors.harga}</p>}
                            </div>

                            {type !== 'proyek' && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                        Format
                                    </label>
                                    <input
                                        type="text"
                                        value={data.format}
                                        onChange={(e) => setData('format', e.target.value)}
                                        placeholder={meta.formatPlaceholder}
                                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                    />
                                    {errors.format && <p className="text-xs text-rose-600 mt-1">{errors.format}</p>}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Deskripsi
                            </label>
                            <textarea
                                rows="4"
                                value={data.deskripsi}
                                onChange={(e) => setData('deskripsi', e.target.value)}
                                placeholder={`Jelaskan rincian ${meta.label.toLowerCase()} ini...`}
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400 resize-y"
                            />
                            {errors.deskripsi && <p className="text-xs text-rose-600 mt-1">{errors.deskripsi}</p>}
                        </div>

                        {type === 'kursus' && (
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Link YouTube Kursus
                                </label>
                                <input
                                    type="url"
                                    value={data.youtube_url}
                                    onChange={(e) => setData('youtube_url', e.target.value)}
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                />
                                <p className="text-[11px] text-slate-400 mt-1">
                                    Masukkan tautan video YouTube untuk materi kursus ini.
                                </p>
                                {errors.youtube_url && <p className="text-xs text-rose-600 mt-1">{errors.youtube_url}</p>}
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Gambar / Thumbnail {meta.label}
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                                />
                                {errors.gambar_file && <p className="text-xs text-rose-600 mt-1">{errors.gambar_file}</p>}
                                {imagePreview && (
                                    <img
                                        src={imagePreview}
                                        alt="Pratinjau gambar"
                                        className="mt-3 h-28 w-48 object-cover rounded-xl border border-slate-200"
                                    />
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    File PDF (Opsional)
                                </label>
                                <input
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    onChange={(e) => setData('pdf_file', e.target.files?.[0] || null)}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                                />
                                <p className="text-[11px] text-slate-400 mt-1">Format .pdf, maksimal 50 MB.</p>
                                {errors.pdf_file && <p className="text-xs text-rose-600 mt-1">{errors.pdf_file}</p>}

                                {isEdit && product?.pdf_url && !data.remove_pdf && (
                                    <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs">
                                        <a
                                            href={product.pdf_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-semibold text-cyan-700 hover:underline truncate"
                                        >
                                            Lihat PDF saat ini
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => setData('remove_pdf', true)}
                                            className="text-rose-600 hover:text-rose-700 font-semibold shrink-0 cursor-pointer"
                                        >
                                            Hapus PDF
                                        </button>
                                    </div>
                                )}
                                {isEdit && data.remove_pdf && (
                                    <p className="mt-2 text-xs text-amber-600">
                                        PDF saat ini akan dihapus saat disimpan.{' '}
                                        <button
                                            type="button"
                                            onClick={() => setData('remove_pdf', false)}
                                            className="underline font-semibold cursor-pointer"
                                        >
                                            Batalkan
                                        </button>
                                    </p>
                                )}
                            </div>

                            {(type === 'produk-digital' || type === 'proyek') && (
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                        File {meta.label} (ZIP / PDF / SLX)
                                    </label>
                                    <input
                                        type="file"
                                        accept=".pdf,.zip,.rar,.slx,.doc,.docx,.csv,.txt"
                                        onChange={(e) => setData('produk_file', e.target.files?.[0] || null)}
                                        className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                                    />
                                    <p className="text-[11px] text-slate-400 mt-1">
                                        {isEdit && product?.file_url
                                            ? `File saat ini: ${product.file_url} (unggah baru jika ingin mengganti).`
                                            : 'Maksimal 50 MB.'}
                                    </p>
                                    {errors.produk_file && <p className="text-xs text-rose-600 mt-1">{errors.produk_file}</p>}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                            <Link
                                href={meta.backHref}
                                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-5 py-2.5 text-xs font-bold text-[#061426] bg-[#00F0FF] hover:bg-cyan-300 disabled:opacity-50 rounded-xl shadow-xs transition cursor-pointer"
                            >
                                {processing ? 'Menyimpan...' : (isEdit ? `Simpan Perubahan` : `Simpan ${meta.label}`)}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}

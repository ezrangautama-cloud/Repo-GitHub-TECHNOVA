import React, { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { buildCsrfHeaders } from '@/utils/csrf';

export default function Prospek() {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('Semua status');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [leads, setLeads] = useState([]);

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3500);
    };

    const loadLeads = () => {
        setLoading(true);
        fetch('/api/admin/leads?per_page=100', {
            credentials: 'same-origin',
            headers: { Accept: 'application/json' },
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                const rows = Array.isArray(json?.data?.data)
                    ? json.data.data
                    : Array.isArray(json?.data)
                      ? json.data
                      : [];
                setLeads(rows);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadLeads();
    }, []);

    const newCount = leads.filter((l) => l.status_lead === 'New').length;
    const followUpCount = leads.filter((l) => l.status_lead === 'Follow Up').length;
    const closedCount = leads.filter((l) => l.status_lead === 'Closed').length;

    const metrics = [
        {
            key: 'total',
            label: 'TOTAL PROSPEK',
            value: String(leads.length),
            sub: 'Tercatat di database',
        },
        {
            key: 'baru',
            label: 'PROSPEK BARU',
            value: String(newCount),
            sub: 'Status New',
        },
        {
            key: 'follow_up',
            label: 'TINDAK LANJUT',
            value: String(followUpCount),
            sub: 'Status Follow Up',
        },
        {
            key: 'closed',
            label: 'SELESAI DITANGGAPI',
            value: String(closedCount),
            sub: 'Status Closed',
        },
    ];

    const filteredLeads = leads.filter((item) => {
        const term = searchQuery.toLowerCase();
        const topic = (
            item.data_tambahan?.service_name ||
            item.data_tambahan?.jenis_pertanyaan ||
            item.tipe_konsultasi ||
            ''
        ).toLowerCase();
        const matchesSearch =
            !term ||
            (item.nama_pengirim || '').toLowerCase().includes(term) ||
            (item.kode_permintaan || '').toLowerCase().includes(term) ||
            (item.email || '').toLowerCase().includes(term) ||
            (item.no_whatsapp || '').toLowerCase().includes(term) ||
            topic.includes(term) ||
            (item.pesan || '').toLowerCase().includes(term);

        const matchesStatus =
            statusFilter === 'Semua status' || item.status_lead === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const handleCreateLead = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        setSaving(true);

        try {
            const res = await fetch('/api/admin/leads', {
                method: 'POST',
                credentials: 'same-origin',
                headers: buildCsrfHeaders({
                    'Content-Type': 'application/json',
                }),
                body: JSON.stringify({
                    nama_pengirim: String(formData.get('prospek') || '').trim(),
                    email: String(formData.get('email') || '').trim() || null,
                    no_whatsapp: String(formData.get('telepon') || '').trim() || null,
                    pesan: String(formData.get('catatan') || '').trim(),
                    status_lead: String(formData.get('status') || 'New'),
                    tipe_konsultasi: 'service',
                    data_tambahan: {
                        perusahaan: String(formData.get('perusahaan') || 'Pribadi'),
                        jenis_pertanyaan: String(formData.get('minat') || 'Konsultasi'),
                        penanggung_jawab: String(formData.get('penanggungJawab') || 'Tim Admin'),
                    },
                }),
            });

            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                showToast(json?.message || 'Gagal menyimpan prospek baru.');
                return;
            }

            setIsAddModalOpen(false);
            loadLeads();
            showToast('Prospek baru berhasil disimpan ke database!');
        } catch {
            showToast('Terjadi kesalahan jaringan.');
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateStatus = async (leadId, statusLead) => {
        try {
            const res = await fetch(`/api/admin/leads/${leadId}/status`, {
                method: 'PATCH',
                credentials: 'same-origin',
                headers: buildCsrfHeaders({
                    'Content-Type': 'application/json',
                }),
                body: JSON.stringify({ status_lead: statusLead }),
            });

            if (res.ok) {
                showToast(`Status prospek diperbarui menjadi ${statusLead}`);
                setSelectedLead(null);
                loadLeads();
            } else {
                showToast('Gagal memperbarui status prospek.');
            }
        } catch {
            showToast('Terjadi kesalahan jaringan.');
        }
    };

    return (
        <AdminLayout activeMenu="prospek" pageTitle="Pengelolaan prospek">
            <Head title="Pengelolaan Prospek - TECHNOVA" />

            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#061426] text-white px-5 py-3 rounded-xl shadow-xl border border-cyan-500/40 flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-sm font-medium">{toastMessage}</span>
                </div>
            )}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0B1727] tracking-tight">
                        Pengelolaan prospek
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Data prospek dan pertanyaan langsung dari halaman Kontak &amp; Konsultasi.
                    </p>
                </div>

                <div className="flex items-center gap-2.5 self-start md:self-auto">
                    <Link
                        href="/admin/konsultasi"
                        className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold px-4 py-2.5 rounded-xl text-xs transition"
                    >
                        Buka Kotak Masuk Konsultasi
                    </Link>
                    <button
                        type="button"
                        onClick={() => setIsAddModalOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-xs cursor-pointer"
                    >
                        <span className="text-sm font-bold leading-none">+</span>
                        <span>Tambah prospek</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {metrics.map((metric) => (
                    <div
                        key={metric.key}
                        className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs"
                    >
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                            {metric.label}
                        </span>
                        <div className="text-3xl font-black text-slate-900 mt-1 tracking-tight">
                            {metric.value}
                        </div>
                        <span className="text-xs font-semibold text-slate-500 block mt-1">
                            {metric.sub}
                        </span>
                    </div>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
                <div className="relative w-full sm:w-80">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari prospek, kode, email, atau WA..."
                        className="w-full px-4 py-2.5 bg-white text-sm text-slate-800 placeholder-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 shadow-xs transition"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1 cursor-pointer"
                        >
                            &times;
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-auto">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs cursor-pointer"
                    >
                        <option value="Semua status">Semua status</option>
                        <option value="New">New</option>
                        <option value="Follow Up">Follow Up</option>
                        <option value="Closed">Closed</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-slate-100">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">Semua prospek</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Data disinkronkan secara langsung dengan tabel pesan &amp; konsultasi
                        </p>
                    </div>
                    <span className="text-[11px] font-bold tracking-wider text-cyan-600 uppercase">
                        {filteredLeads.length} DATA DITAMPILKAN
                    </span>
                </div>

                <div className="overflow-x-auto mt-4">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 rounded-xl text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                                <th className="py-3 px-4 rounded-l-xl">KODE</th>
                                <th className="py-3 px-4">PROSPEK</th>
                                <th className="py-3 px-4">MINAT / TOPIK</th>
                                <th className="py-3 px-4">KONTAK</th>
                                <th className="py-3 px-4">STATUS</th>
                                <th className="py-3 px-4 text-right rounded-r-xl">TINDAKAN</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="py-8 text-center text-slate-400 text-xs">
                                        Memuat daftar prospek...
                                    </td>
                                </tr>
                            ) : filteredLeads.length > 0 ? (
                                filteredLeads.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/60 transition">
                                        <td className="py-4 px-4 font-mono font-bold text-slate-700">
                                            {item.kode_permintaan || `REQ-${item.id}`}
                                        </td>
                                        <td className="py-4 px-4 font-bold text-slate-900">
                                            {item.nama_pengirim}
                                        </td>
                                        <td className="py-4 px-4 text-slate-700 font-medium">
                                            {item.data_tambahan?.jenis_pertanyaan ||
                                                item.data_tambahan?.service_name ||
                                                item.tipe_konsultasi ||
                                                'Konsultasi'}
                                        </td>
                                        <td className="py-4 px-4 text-slate-600">
                                            <div>{item.email || '-'}</div>
                                            {item.no_whatsapp && (
                                                <div className="text-[11px] text-emerald-700 font-mono">
                                                    +{item.no_whatsapp}
                                                </div>
                                            )}
                                        </td>
                                        <td className="py-4 px-4 font-bold text-slate-800">
                                            {item.status_lead}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedLead(item)}
                                                className="inline-flex items-center gap-1 font-bold text-slate-900 hover:text-cyan-600 transition cursor-pointer"
                                            >
                                                <span>Buka</span>
                                                <span className="text-sm leading-none">&rarr;</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="py-8 text-center text-slate-400 text-xs">
                                        Belum ada data prospek yang sesuai.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Detail Prospek */}
            {selectedLead && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Detail Prospek ({selectedLead.kode_permintaan})
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Perbarui status atau tindak lanjut prospek
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedLead(null)}
                                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3 text-xs">
                                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">
                                        Nama Prospek
                                    </span>
                                    <span className="font-bold text-slate-900 block mt-1">
                                        {selectedLead.nama_pengirim}
                                    </span>
                                </div>
                                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">
                                        Topik / Minat
                                    </span>
                                    <span className="font-bold text-slate-900 block mt-1">
                                        {selectedLead.data_tambahan?.jenis_pertanyaan ||
                                            selectedLead.data_tambahan?.service_name ||
                                            selectedLead.tipe_konsultasi}
                                    </span>
                                </div>
                                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">
                                        Email
                                    </span>
                                    <span className="font-mono text-slate-800 block mt-1 break-all">
                                        {selectedLead.email || '-'}
                                    </span>
                                </div>
                                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">
                                        WhatsApp
                                    </span>
                                    <span className="font-mono text-slate-800 block mt-1">
                                        {selectedLead.no_whatsapp ? `+${selectedLead.no_whatsapp}` : '-'}
                                    </span>
                                </div>
                            </div>

                            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                                    Pesan / Catatan Kebutuhan
                                </span>
                                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                                    {selectedLead.pesan}
                                </p>
                            </div>

                            <div className="flex flex-wrap justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedLead(null)}
                                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                                >
                                    Tutup
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleUpdateStatus(selectedLead.id, 'Follow Up')}
                                    className="px-4 py-2 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-xl cursor-pointer"
                                >
                                    Tandai Follow Up
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleUpdateStatus(selectedLead.id, 'Closed')}
                                    className="px-4 py-2 text-xs font-bold text-[#061426] bg-[#00F0FF] hover:bg-cyan-300 rounded-xl cursor-pointer"
                                >
                                    Selesaikan (Closed)
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Tambah Prospek */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-base font-bold text-slate-900">
                                Tambah Prospek Baru
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsAddModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleCreateLead} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Nama Prospek *
                                    </label>
                                    <input
                                        name="prospek"
                                        required
                                        placeholder="contoh: PT Maju Bersama"
                                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Kategori / Instansi
                                    </label>
                                    <select
                                        name="perusahaan"
                                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                                    >
                                        <option value="Industri">Industri</option>
                                        <option value="Universitas">Universitas</option>
                                        <option value="Sekolah">Sekolah</option>
                                        <option value="Pribadi">Pribadi</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Minat Layanan *
                                    </label>
                                    <input
                                        name="minat"
                                        required
                                        placeholder="contoh: Prototipe IoT"
                                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Penanggung Jawab
                                    </label>
                                    <input
                                        name="penanggungJawab"
                                        defaultValue="Tim Admin"
                                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Email
                                    </label>
                                    <input
                                        name="email"
                                        type="email"
                                        placeholder="email@domain.com"
                                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        WhatsApp
                                    </label>
                                    <input
                                        name="telepon"
                                        type="text"
                                        placeholder="0812xxxxxxxx"
                                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Status
                                    </label>
                                    <select
                                        name="status"
                                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                                    >
                                        <option value="New">New</option>
                                        <option value="Follow Up">Follow Up</option>
                                        <option value="Closed">Closed</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Catatan Kebutuhan *
                                </label>
                                <textarea
                                    name="catatan"
                                    required
                                    rows="3"
                                    placeholder="Tuliskan catatan kebutuhan proyek atau konsultasi..."
                                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-4 py-2 text-xs font-bold text-[#061426] bg-[#00F0FF] hover:bg-cyan-300 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                                >
                                    {saving ? 'Menyimpan...' : 'Simpan Prospek'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

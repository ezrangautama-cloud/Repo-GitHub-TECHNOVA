import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function Konsultasi() {
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedLead, setSelectedLead] = useState(null);
    const [responseText, setResponseText] = useState('');
    const [statusFilter, setStatusFilter] = useState('Semua');
    const [searchQuery, setSearchQuery] = useState('');
    const [saving, setSaving] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3500);
    };

    const getCsrfToken = () =>
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const loadLeads = () => {
        setLoading(true);
        fetch('/api/admin/leads?per_page=50', {
            headers: { Accept: 'application/json' },
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                const rows = Array.isArray(json?.data?.data) ? json.data.data : (Array.isArray(json?.data) ? json.data : []);
                setConsultations(rows);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadLeads();
    }, []);

    const handleOpenLead = (lead) => {
        setSelectedLead(lead);
        setResponseText(lead.admin_response || '');
    };

    const handleRespond = async (e) => {
        e.preventDefault();
        if (!selectedLead || !responseText.trim()) return;
        setSaving(true);

        try {
            const res = await fetch(`/api/admin/leads/${selectedLead.id}/respond`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    admin_response: responseText.trim(),
                    status_lead: 'Closed',
                }),
            });

            if (res.ok) {
                showToast('Balasan konsultasi berhasil disimpan.');
                setSelectedLead(null);
                loadLeads();
            } else {
                const err = await res.json().catch(() => ({}));
                showToast(err.message || 'Gagal menyimpan balasan.');
            }
        } catch {
            showToast('Terjadi kesalahan jaringan.');
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateStatus = async (leadId, newStatus) => {
        try {
            const res = await fetch(`/api/admin/leads/${leadId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ status_lead: newStatus }),
            });

            if (res.ok) {
                showToast(`Status diubah menjadi ${newStatus}`);
                loadLeads();
            }
        } catch {
            showToast('Gagal mengubah status.');
        }
    };

    const filteredLeads = consultations.filter((c) => {
        const matchStatus = statusFilter === 'Semua' || c.status_lead === statusFilter;
        const term = searchQuery.toLowerCase();
        const matchSearch =
            !term ||
            (c.kode_permintaan || '').toLowerCase().includes(term) ||
            (c.nama_pengirim || '').toLowerCase().includes(term) ||
            (c.email || '').toLowerCase().includes(term) ||
            (c.pesan || '').toLowerCase().includes(term);
        return matchStatus && matchSearch;
    });

    const getStatusBadge = (status) => {
        if (status === 'Closed') return 'bg-[#DEF7EC] text-[#0E9F6E]';
        if (status === 'Follow Up') return 'bg-amber-50 text-amber-700';
        return 'bg-[#E0F7FA] text-[#00838F]';
    };

    const formatDate = (val) => {
        if (!val) return '-';
        return new Date(val).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AdminLayout activeMenu="konsultasi" searchPlaceholder="Cari konsultasi...">
            <Head title="Konsultasi & Pesan Masuk - Admin TECHNOVA" />

            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#061426] text-white px-5 py-3 rounded-xl shadow-xl border border-cyan-500/40 flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]" />
                    <span className="text-sm font-medium">{toastMessage}</span>
                </div>
            )}

            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0B1727] tracking-tight">
                        Konsultasi & Pesan Kontak
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Kelola seluruh pesan konsultasi dan permintaan layanan yang masuk dari pengguna.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari nama, kode, atau pesan..."
                        className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-cyan-400"
                    />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
                    >
                        <option value="Semua">Semua Status</option>
                        <option value="New">New</option>
                        <option value="Follow Up">Follow Up</option>
                        <option value="Closed">Closed</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs overflow-hidden">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">Semua Konsultasi</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Klik tombol Balas untuk menanggapi permintaan dan mengirim respons ke portal pengguna
                        </p>
                    </div>
                    <span className="text-[10px] font-bold text-cyan-600 uppercase">
                        {filteredLeads.length} DATA DITAMPILKAN
                    </span>
                </div>

                <div className="overflow-x-auto mt-4">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                                <th className="py-3 px-4">Kode</th>
                                <th className="py-3 px-4">Pengirim</th>
                                <th className="py-3 px-4">Topik / Pesan</th>
                                <th className="py-3 px-4">Tanggal</th>
                                <th className="py-3 px-4">Status</th>
                                <th className="py-3 px-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="py-10 text-center text-slate-400">
                                        Memuat daftar konsultasi...
                                    </td>
                                </tr>
                            ) : filteredLeads.length > 0 ? (
                                filteredLeads.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/60 transition">
                                        <td className="py-4 px-4 font-mono font-bold text-slate-700">
                                            {item.kode_permintaan || `REQ-${item.id}`}
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="font-bold text-slate-900">{item.nama_pengirim}</div>
                                            <div className="text-[11px] text-slate-500">{item.email || item.no_whatsapp || '-'}</div>
                                        </td>
                                        <td className="py-4 px-4 max-w-xs">
                                            <div className="text-[10px] font-bold uppercase text-cyan-600 mb-0.5">
                                                {item.data_tambahan?.service_name || item.tipe_konsultasi || 'general'}
                                            </div>
                                            <p className="text-slate-600 truncate">{item.pesan}</p>
                                        </td>
                                        <td className="py-4 px-4 text-slate-500">
                                            {formatDate(item.tanggal_pesan || item.created_at)}
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className={`inline-block font-bold text-xs px-3 py-1 rounded-lg ${getStatusBadge(item.status_lead)}`}>
                                                {item.status_lead}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-right space-x-2 whitespace-nowrap">
                                            <button
                                                onClick={() => handleOpenLead(item)}
                                                className="bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-bold text-xs px-3 py-1.5 rounded-lg cursor-pointer"
                                            >
                                                Balas
                                            </button>
                                            <select
                                                value={item.status_lead}
                                                onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
                                                className="border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-700"
                                            >
                                                <option value="New">New</option>
                                                <option value="Follow Up">Follow Up</option>
                                                <option value="Closed">Closed</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="py-10 text-center text-slate-400">
                                        Belum ada data konsultasi yang sesuai.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedLead && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold text-cyan-600 uppercase">
                                    {selectedLead.kode_permintaan}
                                </span>
                                <h3 className="text-base font-bold text-slate-900">
                                    Balas Konsultasi - {selectedLead.nama_pengirim}
                                </h3>
                            </div>
                            <button
                                onClick={() => setSelectedLead(null)}
                                className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1 cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleRespond} className="p-6 space-y-4">
                            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Pesan Pengguna</span>
                                <p className="text-slate-700 leading-relaxed">{selectedLead.pesan}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Balasan Admin *
                                </label>
                                <textarea
                                    required
                                    rows={4}
                                    value={responseText}
                                    onChange={(e) => setResponseText(e.target.value)}
                                    placeholder="Tulis tanggapan atau tindak lanjut konsultasi..."
                                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-cyan-400"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setSelectedLead(null)}
                                    className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-4 py-2 text-xs font-bold text-[#061426] bg-[#00F0FF] hover:bg-cyan-300 rounded-xl cursor-pointer disabled:opacity-50"
                                >
                                    {saving ? 'Menyimpan...' : 'Kirim Balasan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

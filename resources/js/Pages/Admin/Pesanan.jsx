import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function Pesanan() {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('Semua status');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [verifying, setVerifying] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3500);
    };

    const getCsrfToken = () =>
        document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const mapStatusLabel = (statusPembayaran) => {
        if (['success', 'settlement', 'capture'].includes(statusPembayaran)) return 'Dibayar';
        if (['failed', 'expired', 'cancelled', 'deny'].includes(statusPembayaran)) return 'Gagal';
        return 'Tertunda';
    };

    const loadTransactions = () => {
        setLoading(true);
        fetch('/api/admin/transactions?per_page=50', {
            headers: { Accept: 'application/json' },
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                const rows = Array.isArray(json?.data?.data) ? json.data.data : [];
                setOrders(rows.map((trx) => {
                    const itemsLabel = Array.isArray(trx.detail_transaksis) && trx.detail_transaksis.length > 0
                        ? trx.detail_transaksis.map((d) => d.produk?.nama_produk || `Produk #${d.id_produk}`).join(', ')
                        : 'Item Digital TECHNOVA';
                    return {
                        id: trx.id,
                        pesanan: trx.order_id,
                        pelanggan: trx.user?.name || 'Pelanggan',
                        email: trx.user?.email || '-',
                        item: itemsLabel,
                        total: `Rp ${Number(trx.total_harga || 0).toLocaleString('id-ID')}`,
                        rawStatus: trx.status_pembayaran,
                        status: mapStatusLabel(trx.status_pembayaran),
                        metode: (trx.metode_pembayaran || 'Midtrans / QRIS').toUpperCase(),
                        tanggal: trx.tanggal_transaksi
                            ? new Date(trx.tanggal_transaksi).toLocaleString('id-ID')
                            : '-',
                    };
                }));
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadTransactions();
    }, []);

    const handleVerifyUnlock = async (orderId) => {
        setVerifying(true);
        try {
            const res = await fetch(`/api/admin/transactions/${encodeURIComponent(orderId)}/verify-unlock`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                showToast(data.message || 'Transaksi diverifikasi dan akses dibuka.');
                setSelectedOrder(null);
                loadTransactions();
            } else {
                showToast(data.message || 'Gagal memverifikasi transaksi.');
            }
        } catch {
            showToast('Terjadi kesalahan jaringan.');
        } finally {
            setVerifying(false);
        }
    };

    const filteredOrders = orders.filter((item) => {
        const matchStatus = statusFilter === 'Semua status' || item.status === statusFilter;
        const term = searchQuery.toLowerCase();
        const matchSearch =
            !term ||
            item.pesanan.toLowerCase().includes(term) ||
            item.pelanggan.toLowerCase().includes(term) ||
            item.item.toLowerCase().includes(term);
        return matchStatus && matchSearch;
    });

    const getStatusStyle = (status) => {
        if (status === 'Dibayar') return 'bg-[#DEF7EC] text-[#0E9F6E]';
        if (status === 'Gagal') return 'bg-rose-50 text-rose-700';
        return 'bg-[#E0F7FA] text-[#00838F]';
    };

    const paidCount = orders.filter((o) => o.status === 'Dibayar').length;

    return (
        <AdminLayout activeMenu="pesanan" searchPlaceholder="Cari pesanan...">
            <Head title="Kelola Pesanan - Admin TECHNOVA" />

            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#061426] text-white px-5 py-3 rounded-xl shadow-xl border border-cyan-500/40 flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]" />
                    <span className="text-sm font-medium">{toastMessage}</span>
                </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0B1727] tracking-tight">
                        Pesanan &amp; Transaksi
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Pantau pembayaran Midtrans, verifikasi manual, dan unduh laporan transaksi CSV.
                    </p>
                </div>

                <a
                    href="/api/admin/transactions/export"
                    className="inline-flex items-center gap-2 bg-[#07172B] hover:bg-[#0B213E] text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-slate-800 transition shadow-xs self-start sm:self-auto"
                >
                    Ekspor Pesanan CSV
                </a>
            </div>

            {/* Search & Filter Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
                <div className="relative w-full sm:w-80">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari pesanan, pelanggan, atau item..."
                        className="w-full px-4 py-2.5 bg-white text-xs text-slate-800 placeholder-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 shadow-xs transition"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1"
                        >
                            ✕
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
                        <option value="Dibayar">Dibayar</option>
                        <option value="Tertunda">Tertunda</option>
                        <option value="Gagal">Gagal</option>
                    </select>

                    <button
                        onClick={() => {
                            setStatusFilter('Semua status');
                            setSearchQuery('');
                            loadTransactions();
                        }}
                        className="bg-white border border-slate-200 hover:bg-slate-50 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition cursor-pointer"
                    >
                        Reset
                    </button>
                </div>
            </div>

            {/* Main Data Table Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs mb-6 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-slate-100">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">Semua pesanan</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Klik baris pesanan untuk melihat detail atau membuka akses produk secara manual
                        </p>
                    </div>
                    <span className="text-[10px] font-bold tracking-wider text-cyan-600 uppercase self-start sm:self-auto">
                        {filteredOrders.length} DATA DITAMPILKAN
                    </span>
                </div>

                <div className="overflow-x-auto mt-4">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 rounded-xl text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                                <th className="py-3 px-4 rounded-l-xl">Pesanan</th>
                                <th className="py-3 px-4">Pelanggan</th>
                                <th className="py-3 px-4">Item</th>
                                <th className="py-3 px-4">Total</th>
                                <th className="py-3 px-4 text-right rounded-r-xl">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-slate-400">
                                        Memuat data transaksi...
                                    </td>
                                </tr>
                            ) : filteredOrders.length > 0 ? (
                                filteredOrders.map((item) => (
                                    <tr
                                        key={item.id}
                                        onClick={() => setSelectedOrder(item)}
                                        className="hover:bg-slate-50/60 transition cursor-pointer"
                                    >
                                        <td className="py-4 px-4 font-mono font-bold text-slate-800">
                                            {item.pesanan}
                                        </td>
                                        <td className="py-4 px-4 font-bold text-slate-900">
                                            {item.pelanggan}
                                        </td>
                                        <td className="py-4 px-4 text-slate-700 font-medium">
                                            {item.item}
                                        </td>
                                        <td className="py-4 px-4 font-medium text-slate-900">
                                            {item.total}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <span className={`inline-block font-bold text-xs px-3 py-1 rounded-lg ${getStatusStyle(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-slate-400 text-xs">
                                        Tidak ada pesanan yang sesuai dengan kriteria pencarian.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bottom Summary Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                <span className="text-xs font-bold text-slate-800 block">Transaksi Terbayar</span>
                <div className="text-3xl font-black text-slate-900 mt-1 tracking-tight">{paidCount}</div>
            </div>

            {/* Modal Detail Pesanan */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Detail Pesanan {selectedOrder.pesanan}
                                </h3>
                                <p className="text-xs text-slate-500">Informasi transaksi dan verifikasi akses</p>
                            </div>
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Pelanggan</span>
                                    <span className="text-xs font-bold text-slate-900 block mt-1">{selectedOrder.pelanggan}</span>
                                    <span className="text-[11px] text-slate-500 block">{selectedOrder.email}</span>
                                </div>
                                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Status</span>
                                    <span className={`inline-block font-bold text-xs px-2.5 py-1 rounded-md mt-1 ${getStatusStyle(selectedOrder.status)}`}>
                                        {selectedOrder.status}
                                    </span>
                                </div>
                            </div>

                            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block">Item Dibeli</span>
                                <div className="flex items-center justify-between mt-1">
                                    <span className="text-xs font-bold text-slate-900">{selectedOrder.item}</span>
                                    <span className="text-xs font-black text-slate-900">{selectedOrder.total}</span>
                                </div>
                                <span className="text-[11px] text-slate-500 block mt-1">
                                    Metode: {selectedOrder.metode} &middot; {selectedOrder.tanggal}
                                </span>
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                {selectedOrder.status !== 'Dibayar' && (
                                    <button
                                        onClick={() => handleVerifyUnlock(selectedOrder.pesanan)}
                                        disabled={verifying}
                                        className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                                    >
                                        {verifying ? 'Memverifikasi...' : 'Verifikasi & Buka Akses'}
                                    </button>
                                )}
                                <button
                                    onClick={() => setSelectedOrder(null)}
                                    className="px-4 py-2 text-xs font-bold text-[#061426] bg-[#00F0FF] hover:bg-cyan-300 rounded-xl shadow-xs cursor-pointer"
                                >
                                    Tutup
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

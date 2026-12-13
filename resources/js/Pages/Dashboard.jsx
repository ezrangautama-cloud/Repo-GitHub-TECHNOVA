import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import PortalLayout from '@/Layouts/PortalLayout';

export default function Dashboard() {
    const { auth } = usePage().props;
    const userName = auth?.user?.name || 'Pengguna';

    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState({
        active_courses_count: 0,
        digital_products_count: 0,
        projects_count: 0,
        service_requests_count: 0,
        transactions_count: 0,
    });
    const [recentActivities, setRecentActivities] = useState([]);

    useEffect(() => {
        fetch('/api/user/dashboard', { headers: { Accept: 'application/json' } })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (json?.data?.summary) {
                    setSummary(json.data.summary);
                }
                if (Array.isArray(json?.data?.recent_activities)) {
                    setRecentActivities(json.data.recent_activities);
                }
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const statCards = [
        {
            label: 'Kursus Aktif',
            value: summary.active_courses_count ?? 0,
            hint: 'Kursus video yang telah terbuka di akun Anda',
            href: '/kursus-saya',
            accent: 'text-cyan-600',
        },
        {
            label: 'Produk Digital',
            value: summary.digital_products_count ?? 0,
            hint: 'Modul, jobsheet, & file desain siap unduh',
            href: '/kursus-saya',
            accent: 'text-indigo-600',
        },
        {
            label: 'Proyek Dimiliki',
            value: summary.projects_count ?? 0,
            hint: 'Paket proyek teknik dengan panduan penuh',
            href: '/kursus-saya',
            accent: 'text-emerald-600',
        },
        {
            label: 'Permintaan Layanan',
            value: summary.service_requests_count ?? 0,
            hint: 'Konsultasi & permintaan layanan aktif Anda',
            href: '/layanan-saya',
            accent: 'text-amber-600',
        },
    ];

    const getStatusBadgeClass = (status) => {
        if (['success', 'settlement', 'capture', 'Closed'].includes(status)) {
            return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
        }
        if (['failed', 'expired', 'cancelled'].includes(status)) {
            return 'bg-rose-50 text-rose-700 border border-rose-200';
        }
        return 'bg-cyan-50 text-cyan-700 border border-cyan-200';
    };

    return (
        <PortalLayout activeMenu="dashboard" searchPlaceholder="Cari kursus, produk, atau proyek...">
            <Head title="Dasbor Peserta - TECHNOVA" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0B1727] tracking-tight">
                        Selamat datang kembali, {userName}
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Ringkasan aktivitas belajar, produk digital, dan permintaan konsultasi Anda di TECHNOVA.
                    </p>
                </div>

                <div className="flex items-center gap-2.5 self-start md:self-auto">
                    <Link
                        href="/kursus"
                        className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-2xs"
                    >
                        Jelajahi Katalog
                    </Link>
                    <Link
                        href="/kursus-saya"
                        className="bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-xs"
                    >
                        Buka Kursus Saya
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                {statCards.map((card) => (
                    <Link
                        key={card.label}
                        href={card.href}
                        className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-cyan-400/60 transition block"
                    >
                        <span className="text-xs font-bold text-slate-500 block">{card.label}</span>
                        <div className={`text-3xl font-black mt-2 tracking-tight ${card.accent}`}>
                            {loading ? '—' : card.value}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1.5">{card.hint}</p>
                    </Link>
                ))}
            </div>

            {/* Recent Activity Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">Aktivitas Terbaru</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Riwayat transaksi pembayaran dan pengajuan konsultasi layanan terbaru
                        </p>
                    </div>
                    <span className="text-[11px] font-bold text-cyan-600 uppercase">
                        {summary.transactions_count ?? 0} Transaksi Total
                    </span>
                </div>

                {loading ? (
                    <div className="py-10 text-center text-xs text-slate-400">
                        Memuat data aktivitas dasbor...
                    </div>
                ) : recentActivities.length > 0 ? (
                    <div className="divide-y divide-slate-100 mt-2">
                        {recentActivities.map((act, idx) => (
                            <div key={`${act.code}-${idx}`} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-[11px] font-bold text-slate-500">{act.code}</span>
                                        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                                            {act.type === 'transaction' ? 'Transaksi' : 'Layanan'}
                                        </span>
                                    </div>
                                    <h3 className="text-xs font-bold text-slate-900 mt-0.5">{act.title}</h3>
                                    {act.date && (
                                        <span className="text-[11px] text-slate-400 block mt-0.5">
                                            {new Date(act.date).toLocaleString('id-ID')}
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    {act.amount !== null && act.amount !== undefined && (
                                        <span className="text-xs font-bold text-slate-900">
                                            {Number(act.amount) > 0 ? `Rp ${Number(act.amount).toLocaleString('id-ID')}` : 'Gratis'}
                                        </span>
                                    )}
                                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${getStatusBadgeClass(act.status)}`}>
                                        {act.status_label || act.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-10 text-center">
                        <p className="text-xs font-semibold text-slate-600 mb-2">Belum ada transaksi atau permintaan layanan.</p>
                        <div className="flex justify-center gap-2">
                            <Link href="/kursus" className="text-xs font-bold text-cyan-600 hover:underline">
                                Jelajahi Kursus
                            </Link>
                            <span className="text-slate-300">&middot;</span>
                            <Link href="/kontak" className="text-xs font-bold text-cyan-600 hover:underline">
                                Hubungi Tim TECHNOVA
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </PortalLayout>
    );
}

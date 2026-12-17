import React, { useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import { buildCsrfHeaders } from '@/utils/csrf';

const TOPIC_OPTIONS = [
    { value: 'kursus', label: 'Kursus & Pelatihan Teknik' },
    { value: 'prototipe', label: 'Prototipe & Proyek IoT' },
    { value: 'laboratorium', label: 'Kebutuhan Laboratorium & DAQ' },
    { value: 'plts', label: 'Perancangan & Pemantauan PLTS' },
    { value: 'produk_digital', label: 'Produk Digital & Skematik' },
    { value: 'umum', label: 'Pertanyaan Umum & Kemitraan' },
];

export default function Contact({
    whatsappNumber = '6289505252839',
    quickWhatsappUrl = '',
    initialTopic = '',
    initialService = '',
    serviceOptions = [],
}) {
    const { auth } = usePage().props;
    const authUser = auth?.user || null;

    const resolvedInitialJenis = useMemo(() => {
        const candidate = (initialTopic || initialService || '').toLowerCase();
        if (!candidate) return '';
        const matchedOption = TOPIC_OPTIONS.find(
            (opt) =>
                opt.value === candidate ||
                opt.label.toLowerCase().includes(candidate)
        );
        return matchedOption ? matchedOption.value : 'prototipe';
    }, [initialTopic, initialService]);

    const [form, setForm] = useState({
        nama: authUser?.name || '',
        email: authUser?.email || '',
        no_whatsapp: authUser?.no_whatsapp || '',
        jenis: resolvedInitialJenis,
        service_id: '',
        konteks: initialService
            ? `Saya ingin berkonsultasi mengenai layanan ${initialService}. `
            : '',
    });

    const [submitting, setSubmitting] = useState(false);
    const [submissionResult, setSubmissionResult] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    const [quickMessage, setQuickMessage] = useState(
        'Halo Tim TECHNOVA, saya ingin berkonsultasi mengenai kursus, proyek IoT, atau solusi teknik.'
    );
    const [openingQuickWa, setOpeningQuickWa] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setFieldErrors({});

        if (!form.nama.trim()) {
            setErrorMessage('Nama lengkap wajib diisi.');
            return;
        }
        if (!form.email.trim() && !form.no_whatsapp.trim()) {
            setErrorMessage('Isi minimal salah satu kontak: Email atau Nomor WhatsApp.');
            return;
        }
        if (!form.jenis) {
            setErrorMessage('Silakan pilih jenis pertanyaan atau topik konsultasi.');
            return;
        }
        if (form.konteks.trim().length < 3) {
            setErrorMessage('Konteks proyek atau pertanyaan minimal 3 karakter.');
            return;
        }

        const topicOption = TOPIC_OPTIONS.find((opt) => opt.value === form.jenis);
        const selectedService = Array.isArray(serviceOptions)
            ? serviceOptions.find((s) => String(s.id) === String(form.service_id))
            : null;
        const topicLabel = topicOption?.label || form.jenis;
        const isGeneral = form.jenis === 'umum';

        setSubmitting(true);
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                credentials: 'same-origin',
                headers: buildCsrfHeaders({
                    'Content-Type': 'application/json',
                }),
                body: JSON.stringify({
                    nama_pengirim: form.nama.trim(),
                    email: form.email.trim() || null,
                    no_whatsapp: form.no_whatsapp.trim() || null,
                    jenis_pertanyaan: topicLabel,
                    tipe_konsultasi: isGeneral ? 'general' : 'service',
                    service_id: selectedService ? selectedService.id : null,
                    service_name: selectedService?.nama_produk || topicLabel,
                    pesan: form.konteks.trim(),
                }),
            });

            const json = await res.json().catch(() => ({}));

            if (!res.ok) {
                setFieldErrors(json?.errors || {});
                setErrorMessage(
                    json?.message || 'Gagal mengirim pertanyaan. Periksa kembali isian formulir Anda.'
                );
                return;
            }

            const lead = json?.data?.lead || {};
            setSubmissionResult({
                kodePermintaan: lead.kode_permintaan || `REQ-${lead.id || ''}`,
                nama: lead.nama_pengirim || form.nama.trim(),
                email: lead.email || form.email.trim(),
                noWhatsapp: lead.no_whatsapp || form.no_whatsapp.trim(),
                whatsappUrl: json?.data?.whatsapp_url || quickWhatsappUrl,
                message: json?.message || 'Pesan konsultasi berhasil dicatat.',
            });
            setForm((prev) => ({
                ...prev,
                konteks: '',
            }));
        } catch {
            setErrorMessage('Terjadi kesalahan jaringan saat menghubungi server. Silakan coba lagi.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleQuickWhatsApp = async () => {
        setOpeningQuickWa(true);
        const fallbackUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            quickMessage.trim() || 'Halo Tim TECHNOVA'
        )}`;

        try {
            const res = await fetch('/api/contact/quick-whatsapp', {
                method: 'POST',
                credentials: 'same-origin',
                headers: buildCsrfHeaders({
                    'Content-Type': 'application/json',
                }),
                body: JSON.stringify({
                    nama_pengirim: form.nama.trim() || authUser?.name || 'Calon Klien',
                    pesan: quickMessage.trim() || 'Saya ingin berkonsultasi mengenai layanan TECHNOVA.',
                    tipe_konsultasi: 'general',
                }),
            });
            const json = await res.json().catch(() => ({}));
            const targetUrl = json?.data?.whatsapp_url || fallbackUrl;
            window.open(targetUrl, '_blank', 'noopener,noreferrer');
        } catch {
            window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
        } finally {
            setOpeningQuickWa(false);
        }
    };

    const renderFieldError = (keys) => {
        for (const key of keys) {
            if (Array.isArray(fieldErrors[key]) && fieldErrors[key].length > 0) {
                return (
                    <p className="text-xs text-red-600 font-medium mt-1">
                        {fieldErrors[key][0]}
                    </p>
                );
            }
        }
        return null;
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#F4F8FC] text-[#0A1D33] font-sans">
            <Head title="Kontak TECHNOVA" />

            <Navbar active="kontak" />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="bg-[#071A2F] text-white">
                    <div className="max-w-7xl mx-auto px-6 md:px-14 py-11 flex flex-col lg:flex-row items-center gap-12">
                        <div className="flex-1 space-y-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-[#19C6E7]">
                                Mulai diskusi terarah
                            </p>
                            <h1 className="text-3xl sm:text-4xl lg:text-[43px] font-bold leading-[1.06] text-white">
                                Ceritakan tantangan di balik kebutuhan Anda
                            </h1>
                            <p className="text-sm text-[#AFC4D8] leading-[1.55] max-w-2xl">
                                Sampaikan kebutuhan kursus, prototipe, proyek IoT, laboratorium, atau PLTS Anda. Pesan Anda tercatat langsung ke tim TECHNOVA dan dapat ditindaklanjuti via portal maupun WhatsApp.
                            </p>
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Link
                                    href="/kursus"
                                    className="inline-flex items-center gap-2 bg-white text-[#071A2F] hover:bg-slate-100 px-5 h-[42px] rounded-md text-sm font-bold transition"
                                >
                                    <span>Jelajahi solusi</span>
                                    <span>&rarr;</span>
                                </Link>
                                <a
                                    href="#form-kontak"
                                    className="inline-flex items-center gap-2 border border-[#3AE7DF] text-[#3AE7DF] hover:bg-[#3AE7DF]/10 px-5 h-[42px] rounded-md text-sm font-bold transition"
                                >
                                    <span>Hubungi TECHNOVA</span>
                                    <span>&rarr;</span>
                                </a>
                            </div>
                        </div>

                        <div className="relative w-full lg:w-[375px] h-[270px] rounded-lg overflow-hidden shrink-0">
                            <img
                                src="/images/figma/hero-about.png"
                                alt="Perangkat Instrumentasi & IoT TECHNOVA"
                                className="w-full h-full object-cover"
                            />
                            <div
                                className="absolute inset-0 pointer-events-none"
                                style={{
                                    backgroundImage:
                                        'linear-gradient(153deg, rgba(7, 26, 43, 0.18) 6%, rgba(7, 26, 43, 0.74) 94%), linear-gradient(0deg, rgb(7, 26, 43) 0%, rgba(7, 26, 43, 0) 40%)',
                                }}
                            />
                        </div>
                    </div>
                </section>

                {/* Contact Workspace: 8 Col Form + 4 Col Direct Channels */}
                <section id="form-kontak" className="max-w-7xl mx-auto px-6 md:px-14 py-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left Column: Consultation Form */}
                        <div className="lg:col-span-8">
                            <form
                                onSubmit={handleSubmit}
                                className="bg-white border border-[#CFE0EE] rounded-[20px] p-6 sm:p-8 space-y-5 shadow-xs"
                            >
                                <div>
                                    <h2 className="text-[21px] font-bold text-[#0A1D33]">
                                        Pertanyaan proyek &amp; konsultasi
                                    </h2>
                                    <p className="text-xs text-[#5A6B7F] mt-1">
                                        Kolom bertanda * wajib diisi. Cantumkan email atau nomor WhatsApp agar tim TECHNOVA dapat membalas pertanyaan Anda.
                                    </p>
                                </div>

                                {errorMessage && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-xs font-semibold">
                                        {errorMessage}
                                    </div>
                                )}

                                {submissionResult && (
                                    <div className="bg-[#EAF9FA] border border-[#3AE7DF] text-[#071A2F] rounded-2xl p-5 space-y-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-xs font-extrabold uppercase tracking-wider text-[#00838F] bg-white px-2.5 py-1 rounded-md border border-cyan-200">
                                                Tiket {submissionResult.kodePermintaan}
                                            </span>
                                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                                                Tercatat di Sistem
                                            </span>
                                        </div>

                                        <p className="text-sm font-bold text-[#071A2F]">
                                            Terima kasih, {submissionResult.nama}! {submissionResult.message}
                                        </p>
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            Notifikasi telah diteruskan ke Admin TECHNOVA. Balasan akan dikirimkan ke{' '}
                                            <span className="font-semibold">
                                                {submissionResult.email || submissionResult.noWhatsapp}
                                            </span>
                                            {authUser ? ' dan dapat dipantau melalui menu Layanan Saya.' : '.'}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                            {submissionResult.whatsappUrl && (
                                                <a
                                                    href={submissionResult.whatsappUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                                                >
                                                    <span>Lanjutkan via WhatsApp</span>
                                                    <span>&rarr;</span>
                                                </a>
                                            )}
                                            {authUser && (
                                                <Link
                                                    href="/layanan-saya"
                                                    className="inline-flex items-center gap-1.5 bg-[#071A2F] hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                                                >
                                                    <span>Pantau di Layanan Saya</span>
                                                    <span>&rarr;</span>
                                                </Link>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setSubmissionResult(null)}
                                                className="inline-flex items-center gap-1 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                                            >
                                                Kirim pertanyaan lain
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-bold text-[#0A1D33]">
                                            Nama lengkap *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={form.nama}
                                            onChange={(e) => setForm({ ...form, nama: e.target.value })}
                                            placeholder="Nama lengkap Anda"
                                            className="w-full h-10 bg-[#F4F8FC] border border-[#CFE0EE] rounded-md px-3 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F] focus:outline-none focus:border-[#3AE7DF]"
                                        />
                                        {renderFieldError(['nama_pengirim', 'nama'])}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-bold text-[#0A1D33]">
                                            Nomor WhatsApp
                                        </label>
                                        <input
                                            type="text"
                                            value={form.no_whatsapp}
                                            onChange={(e) => setForm({ ...form, no_whatsapp: e.target.value })}
                                            placeholder="0812xxxxxxxx"
                                            className="w-full h-10 bg-[#F4F8FC] border border-[#CFE0EE] rounded-md px-3 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F] focus:outline-none focus:border-[#3AE7DF]"
                                        />
                                        {renderFieldError(['no_whatsapp'])}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-bold text-[#0A1D33]">
                                            Email {form.no_whatsapp.trim() ? '(opsional)' : '*'}
                                        </label>
                                        <input
                                            type="email"
                                            required={!form.no_whatsapp.trim()}
                                            value={form.email}
                                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                                            placeholder="name@example.com"
                                            className="w-full h-10 bg-[#F4F8FC] border border-[#CFE0EE] rounded-md px-3 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F] focus:outline-none focus:border-[#3AE7DF]"
                                        />
                                        {renderFieldError(['email'])}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-bold text-[#0A1D33]">
                                            Jenis pertanyaan *
                                        </label>
                                        <select
                                            required
                                            value={form.jenis}
                                            onChange={(e) => setForm({ ...form, jenis: e.target.value })}
                                            className="w-full h-10 bg-[#F4F8FC] border border-[#CFE0EE] rounded-md px-3 text-sm text-[#0A1D33] focus:outline-none focus:border-[#3AE7DF]"
                                        >
                                            <option value="">Pilih topik konsultasi atau layanan</option>
                                            {TOPIC_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                        {renderFieldError(['jenis_pertanyaan', 'tipe_konsultasi'])}
                                    </div>
                                </div>

                                {Array.isArray(serviceOptions) && serviceOptions.length > 0 && (
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-bold text-[#0A1D33]">
                                            Layanan spesifik terkait (opsional)
                                        </label>
                                        <select
                                            value={form.service_id}
                                            onChange={(e) => setForm({ ...form, service_id: e.target.value })}
                                            className="w-full h-10 bg-[#F4F8FC] border border-[#CFE0EE] rounded-md px-3 text-sm text-[#0A1D33] focus:outline-none focus:border-[#3AE7DF]"
                                        >
                                            <option value="">-- Tidak memilih layanan spesifik --</option>
                                            {serviceOptions.map((srv) => (
                                                <option key={srv.id} value={srv.id}>
                                                    {srv.nama_produk}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div className="space-y-1.5">
                                    <label className="block text-sm font-bold text-[#0A1D33]">
                                        Konteks proyek / pertanyaan *
                                    </label>
                                    <textarea
                                        required
                                        rows={4}
                                        value={form.konteks}
                                        onChange={(e) => setForm({ ...form, konteks: e.target.value })}
                                        placeholder="Jelaskan kebutuhan sistem, spesifikasi, jadwal, atau pertanyaan teknis Anda..."
                                        className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-md p-3 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F] focus:outline-none focus:border-[#3AE7DF]"
                                    />
                                    {renderFieldError(['pesan'])}
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                                    <p className="text-xs text-[#5A6B7F]">
                                        Dengan mengirim formulir ini, pesan Anda langsung tersimpan dan diteruskan ke Admin TECHNOVA.
                                    </p>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="inline-flex items-center justify-center gap-2 bg-[#3AE7DF] hover:bg-cyan-300 disabled:opacity-60 border border-[#3AE7DF] text-[#0B1F3A] px-5 h-[42px] rounded-md text-sm font-bold transition cursor-pointer shrink-0"
                                    >
                                        <span>{submitting ? 'Mengirim...' : 'Kirim pertanyaan'}</span>
                                        <span>&rarr;</span>
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Right Column: Direct WhatsApp Consultation & Info */}
                        <div className="lg:col-span-4 space-y-5">
                            <div className="bg-[#071A2F] text-white rounded-[20px] p-6 border border-slate-800 space-y-4">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#25D366]" />
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#3AE7DF]">
                                        Konsultasi Cepat WhatsApp
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold leading-snug">
                                    Butuh respons cepat melalui WhatsApp?
                                </h3>
                                <p className="text-xs text-[#AFC4D8] leading-relaxed">
                                    Tuliskan pesan singkat di bawah ini untuk langsung terhubung ke tim teknis TECHNOVA (+{whatsappNumber}).
                                </p>
                                <textarea
                                    rows={3}
                                    value={quickMessage}
                                    onChange={(e) => setQuickMessage(e.target.value)}
                                    className="w-full bg-[#0D233D] border border-slate-700 rounded-xl p-3 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-[#3AE7DF]"
                                />
                                <button
                                    type="button"
                                    onClick={handleQuickWhatsApp}
                                    disabled={openingQuickWa}
                                    className="w-full bg-[#25D366] hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <span>{openingQuickWa ? 'Menyiapkan tautan...' : 'Chat via WhatsApp Sekarang'}</span>
                                    <span>&rarr;</span>
                                </button>
                            </div>

                            <div className="bg-white border border-[#CFE0EE] rounded-[20px] p-6 space-y-4">
                                <h3 className="text-sm font-bold text-[#0A1D33]">
                                    Informasi Kontak &amp; Pelacakan
                                </h3>
                                <div className="space-y-3 text-xs text-[#5A6B7F]">
                                    <div>
                                        <span className="font-bold text-[#0A1D33] block">Email Resmi</span>
                                        <span className="font-mono">hello@technova.id</span>
                                    </div>
                                    <div>
                                        <span className="font-bold text-[#0A1D33] block">WhatsApp Support</span>
                                        <span className="font-mono">+{whatsappNumber}</span>
                                    </div>
                                    <div>
                                        <span className="font-bold text-[#0A1D33] block">Jam Operasional</span>
                                        <span>Senin &ndash; Jumat, 08.30 &ndash; 17.00 WIB</span>
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-slate-100">
                                    {authUser ? (
                                        <Link
                                            href="/layanan-saya"
                                            className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 hover:underline"
                                        >
                                            <span>Lihat riwayat &amp; balasan di Layanan Saya</span>
                                            <span>&rarr;</span>
                                        </Link>
                                    ) : (
                                        <p className="text-[11px] text-[#5A6B7F]">
                                            Sudah punya akun?{' '}
                                            <Link href="/login" className="text-cyan-700 font-bold hover:underline">
                                                Masuk ke portal
                                            </Link>{' '}
                                            untuk melacak status konsultasi secara langsung.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

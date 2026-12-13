import React from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';

export default function VerifyEmail({ email, status, success }) {
    const { post, processing } = useForm({});

    const resend = (e) => {
        e.preventDefault();
        post('/email/verification-notification');
    };

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-[#020B1C] flex flex-col justify-center items-center px-6 py-12 font-sans text-white relative overflow-hidden">
            <Head title="Verifikasi Email - TECHNOVA" />

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="w-full max-w-md bg-[#09152B] border border-slate-800/80 rounded-2xl shadow-2xl p-8 md:p-10 relative z-10 backdrop-blur-sm">
                <div className="flex flex-col items-center text-center mb-6">
                    <Link href="/" className="flex items-center gap-3 mb-5 group">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <span className="font-bold text-xl tracking-widest uppercase">TECHNOVA</span>
                    </Link>

                    <h1 className="text-2xl font-bold tracking-tight mb-2">Verifikasi Alamat Email Anda</h1>
                    <p className="text-sm text-slate-400 leading-relaxed">
                        Sebelum masuk ke dasbor pembelajaran dan checkout, klik tautan verifikasi yang telah kami kirimkan ke{' '}
                        <strong className="text-cyan-400">{email}</strong>.
                    </p>
                </div>

                {success && (
                    <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                        {success}
                    </div>
                )}

                {status && (
                    <div className="mb-4 p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-200 text-xs font-medium">
                        {status === 'verification-link-sent'
                            ? 'Tautan verifikasi baru telah dikirim ke alamat email Anda.'
                            : status}
                    </div>
                )}

                <form onSubmit={resend} className="space-y-4">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3.5 px-4 bg-[#00A2B9] hover:bg-[#008C9E] text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/20 transition cursor-pointer disabled:opacity-50 text-sm"
                    >
                        {processing ? 'Mengirim ulang...' : 'Kirim Ulang Email Verifikasi'}
                    </button>
                </form>

                <div className="mt-6 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-5">
                    <Link href="/" className="hover:text-cyan-400 transition">
                        Beranda
                    </Link>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="text-rose-400 hover:text-rose-300 font-semibold transition cursor-pointer"
                    >
                        Keluar Akun
                    </button>
                </div>
            </div>
        </div>
    );
}

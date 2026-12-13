import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

export default function ResetPassword({ token, email: initialEmail = '', error }) {
    const { data, setData, post, processing, errors } = useForm({
        token: token || '',
        email: initialEmail || '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/reset-password');
    };

    return (
        <div className="min-h-screen bg-[#020B1C] flex flex-col justify-center items-center px-6 py-12 font-sans text-white relative overflow-hidden">
            <Head title="Atur Ulang Kata Sandi - TECHNOVA" />

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="w-full max-w-md bg-[#09152B] border border-slate-800/80 rounded-2xl shadow-2xl p-8 md:p-10 relative z-10 backdrop-blur-sm">
                <div className="flex flex-col items-center text-center mb-7">
                    <Link href="/" className="flex items-center gap-3 mb-5 group">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <span className="font-bold text-xl tracking-widest uppercase">TECHNOVA</span>
                    </Link>

                    <h1 className="text-2xl font-bold tracking-tight mb-2">Atur Ulang Kata Sandi</h1>
                    <p className="text-sm text-slate-400">Masukkan kata sandi baru untuk akun Anda.</p>
                </div>

                {error && (
                    <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium">
                        {error}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="w-full px-4 py-3 bg-[#020B1C] border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                            required
                        />
                        {errors.email && <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                            Kata Sandi Baru
                        </label>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Minimal 8 karakter"
                            className="w-full px-4 py-3 bg-[#020B1C] border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                            required
                        />
                        {errors.password && <p className="mt-1.5 text-xs text-rose-400">{errors.password}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                            Konfirmasi Kata Sandi Baru
                        </label>
                        <input
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            placeholder="Ulangi kata sandi baru"
                            className="w-full px-4 py-3 bg-[#020B1C] border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3.5 px-4 bg-[#00A2B9] hover:bg-[#008C9E] text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/20 transition cursor-pointer disabled:opacity-50 text-sm"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <Link href="/login" className="text-xs font-medium text-cyan-400 hover:text-cyan-300 transition">
                        &larr; Kembali ke halaman Masuk
                    </Link>
                </div>
            </div>
        </div>
    );
}

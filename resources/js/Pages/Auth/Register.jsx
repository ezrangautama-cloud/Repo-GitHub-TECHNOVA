import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';

export default function Register({ error = null }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        no_whatsapp: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <div className="font-sans antialiased bg-[#F4F8FC] text-[#0A1D33] min-h-screen flex flex-col">
            <Head title="Buat akun TECHNOVA" />

            <Navbar active="" />

            <main className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-[460px] bg-white border border-[#CFE0EE] rounded-2xl p-8 shadow-xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A1D33] block mb-1.5">
                        TECHNOVA &middot; PORTAL PESERTA
                    </span>
                    <h1 className="text-2xl font-extrabold text-[#0A1D33]">
                        Buat akun TECHNOVA
                    </h1>
                    <p className="text-xs text-[#5A6B7F] mt-1.5 leading-relaxed">
                        Daftar untuk mengakses kursus teknik, produk digital, dan konsultasi layanan.
                    </p>

                    {error && (
                        <div className="mt-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-lg text-xs font-semibold">
                            {error}
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-5 space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-xs font-bold text-[#0A1D33] mb-1.5">
                                Nama lengkap
                            </label>
                            <input
                                type="text"
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                                autoFocus
                                placeholder="Nama lengkap Anda"
                                className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-lg px-3.5 py-2.5 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F]/70 focus:outline-none focus:ring-2 focus:ring-[#3AE7DF]/50 focus:border-[#3AE7DF] transition"
                            />
                            {errors.name && <div className="text-rose-600 text-xs mt-1">{errors.name}</div>}
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-xs font-bold text-[#0A1D33] mb-1.5">
                                Email
                            </label>
                            <input
                                type="email"
                                id="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                placeholder="nama@email.com"
                                className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-lg px-3.5 py-2.5 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F]/70 focus:outline-none focus:ring-2 focus:ring-[#3AE7DF]/50 focus:border-[#3AE7DF] transition"
                            />
                            {errors.email && <div className="text-rose-600 text-xs mt-1">{errors.email}</div>}
                        </div>

                        <div>
                            <label htmlFor="no_whatsapp" className="block text-xs font-bold text-[#0A1D33] mb-1.5">
                                No. WhatsApp <span className="text-[#5A6B7F] font-normal">(opsional)</span>
                            </label>
                            <input
                                type="text"
                                id="no_whatsapp"
                                value={data.no_whatsapp}
                                onChange={(e) => setData('no_whatsapp', e.target.value)}
                                placeholder="081234567890"
                                className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-lg px-3.5 py-2.5 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F]/70 focus:outline-none focus:ring-2 focus:ring-[#3AE7DF]/50 focus:border-[#3AE7DF] transition"
                            />
                            {errors.no_whatsapp && <div className="text-rose-600 text-xs mt-1">{errors.no_whatsapp}</div>}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-bold text-[#0A1D33] mb-1.5">
                                Kata sandi
                            </label>
                            <input
                                type="password"
                                id="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                required
                                placeholder="Minimal 8 karakter"
                                className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-lg px-3.5 py-2.5 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F]/70 focus:outline-none focus:ring-2 focus:ring-[#3AE7DF]/50 focus:border-[#3AE7DF] transition"
                            />
                            {errors.password && <div className="text-rose-600 text-xs mt-1">{errors.password}</div>}
                        </div>

                        <div>
                            <label htmlFor="password_confirmation" className="block text-xs font-bold text-[#0A1D33] mb-1.5">
                                Konfirmasi kata sandi
                            </label>
                            <input
                                type="password"
                                id="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                required
                                placeholder="Ulangi kata sandi"
                                className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-lg px-3.5 py-2.5 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F]/70 focus:outline-none focus:ring-2 focus:ring-[#3AE7DF]/50 focus:border-[#3AE7DF] transition"
                            />
                            {errors.password_confirmation && (
                                <div className="text-rose-600 text-xs mt-1">{errors.password_confirmation}</div>
                            )}
                        </div>

                        <div className="space-y-2.5 pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-[#3AE7DF] hover:bg-cyan-300 disabled:opacity-60 text-[#071A2F] font-bold py-2.5 px-4 rounded-lg text-xs transition cursor-pointer"
                            >
                                {processing ? 'Mendaftarkan...' : 'Daftar dan buka portal'}
                            </button>

                            <a
                                href="/auth/google"
                                className="w-full bg-white border border-[#CFE0EE] hover:bg-[#F4F8FC] text-[#0A1D33] font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2.5 text-xs transition cursor-pointer"
                            >
                                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                                    <path
                                        fill="#4285F4"
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                                    />
                                    <path
                                        fill="#EA4335"
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                                    />
                                </svg>
                                <span>Daftar dengan Google</span>
                            </a>

                            <Link
                                href="/login"
                                className="w-full block text-center bg-[#3AE7DF] hover:bg-cyan-300 text-[#071A2F] font-bold py-2.5 px-4 rounded-lg text-xs transition"
                            >
                                Sudah punya akun? Masuk
                            </Link>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}

import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';

export default function Login({ error = null, success = null }) {
    const { data, setData, post, processing, errors } = useForm({
        username: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="font-sans antialiased bg-[#F4F8FC] text-[#0A1D33] min-h-screen flex flex-col">
            <Head title="Masuk ke TECHNOVA" />

            <Navbar active="" />

            <main className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-[460px] bg-white border border-[#CFE0EE] rounded-2xl p-8 shadow-xs">
                    <h1 className="text-2xl font-extrabold text-[#0A1D33]">
                        Masuk ke TECHNOVA
                    </h1>
                    <p className="text-xs text-[#5A6B7F] mt-1.5 leading-relaxed">
                        Masuk menggunakan akun terdaftar atau akun Google Anda untuk mengakses portal peserta dan layanan.
                    </p>

                    {error && (
                        <div className="mt-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-lg text-xs font-semibold">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-2.5 rounded-lg text-xs font-semibold">
                            {success}
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-5 space-y-4">
                        <div>
                            <label htmlFor="username" className="block text-xs font-bold text-[#0A1D33] mb-1.5">
                                Email
                            </label>
                            <input
                                type="text"
                                id="username"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value)}
                                required
                                autoFocus
                                placeholder="nama@email.com"
                                className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-lg px-3.5 py-2.5 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F]/70 focus:outline-none focus:ring-2 focus:ring-[#3AE7DF]/50 focus:border-[#3AE7DF] transition"
                            />
                            {errors.username && <div className="text-rose-600 text-xs mt-1">{errors.username}</div>}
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
                                placeholder="Masukkan kata sandi"
                                className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-lg px-3.5 py-2.5 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F]/70 focus:outline-none focus:ring-2 focus:ring-[#3AE7DF]/50 focus:border-[#3AE7DF] transition"
                            />
                            {errors.password && <div className="text-rose-600 text-xs mt-1">{errors.password}</div>}
                        </div>

                        <div className="flex items-center justify-between text-xs text-[#5A6B7F]">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="w-4 h-4 rounded border-[#CFE0EE] text-[#071A2F] focus:ring-[#3AE7DF]"
                                />
                                <span>Ingat saya</span>
                            </label>
                        </div>

                        <div className="space-y-2.5 pt-1">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-[#3AE7DF] hover:bg-cyan-300 disabled:opacity-60 text-[#071A2F] font-bold py-2.5 px-4 rounded-lg text-xs transition cursor-pointer"
                            >
                                {processing ? 'Memproses...' : 'Masuk'}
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
                                <span>Login dengan Google</span>
                            </a>

                            <Link
                                href="/register"
                                className="w-full block text-center bg-[#3AE7DF] hover:bg-cyan-300 text-[#071A2F] font-bold py-2.5 px-4 rounded-lg text-xs transition"
                            >
                                Buat akun
                            </Link>

                            <Link
                                href="/forgot-password"
                                className="w-full block text-center bg-[#3AE7DF] hover:bg-cyan-300 text-[#071A2F] font-bold py-2.5 px-4 rounded-lg text-xs transition"
                            >
                                Lupa kata sandi
                            </Link>
                        </div>
                    </form>

                    <div className="mt-5 text-center">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A1D33] hover:text-cyan-700 transition"
                        >
                            <span>Lanjut ke beranda tanpa akun</span>
                            <span>&rarr;</span>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}

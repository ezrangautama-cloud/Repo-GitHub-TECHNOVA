import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        if (!email) return;
        setSent(true);
    };

    return (
        <div className="font-sans antialiased bg-[#F4F8FC] text-[#0A1D33] min-h-screen flex flex-col">
            <Head title="Lupa Kata Sandi - TECHNOVA" />

            <Navbar active="" />

            <main className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-[460px] bg-white border border-[#CFE0EE] rounded-2xl p-8 shadow-xs">
                    <h1 className="text-2xl font-extrabold text-[#0A1D33]">
                        Lupa kata sandi?
                    </h1>
                    <p className="text-xs text-[#5A6B7F] mt-1.5 leading-relaxed">
                        Masukkan email akun.
                    </p>

                    {sent && (
                        <div className="mt-4 bg-[#DDF8FC] border border-[#3AE7DF] text-[#071A2F] px-4 py-3 rounded-lg text-xs font-medium">
                            Tautan pemulihan kata sandi telah dikirim ke <b>{email}</b>. Silakan periksa kotak masuk Anda.
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-5 space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-xs font-bold text-[#0A1D33] mb-1.5">
                                Email
                            </label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoFocus
                                placeholder="nama@email.com"
                                className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-lg px-3.5 py-2.5 text-sm text-[#0A1D33] placeholder:text-[#5A6B7F]/70 focus:outline-none focus:ring-2 focus:ring-[#3AE7DF]/50 focus:border-[#3AE7DF] transition"
                            />
                        </div>

                        <div className="space-y-2.5 pt-1">
                            <button
                                type="submit"
                                className="w-full bg-[#3AE7DF] hover:bg-cyan-300 text-[#071A2F] font-bold py-2.5 px-4 rounded-lg text-xs transition cursor-pointer"
                            >
                                Kirim tautan pemulihan
                            </button>

                            <Link
                                href="/login"
                                className="w-full block text-center bg-[#3AE7DF] hover:bg-cyan-300 text-[#071A2F] font-bold py-2.5 px-4 rounded-lg text-xs transition"
                            >
                                Kembali ke halaman masuk
                            </Link>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}

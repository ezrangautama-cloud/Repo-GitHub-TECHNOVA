import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function Navbar({ active = 'beranda' }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const { auth } = usePage().props;
    const authUser = auth?.user;

    const initials = (authUser?.name || 'U')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') || 'U';

    const portalHref = authUser?.role === 'Admin' ? '/admin/kursus' : '/dashboard';
    const portalLabel = authUser?.role === 'Admin' ? 'Konsol Admin' : 'Dasbor Peserta';

    const navLinks = [
        { key: 'beranda', label: 'Beranda', href: '/' },
        { key: 'layanan', label: 'Layanan', href: '/layanan' },
        { key: 'kursus', label: 'Kursus', href: '/kursus' },
        { key: 'produk-digital', label: 'Produk Digital', href: '/produk-digital' },
        { key: 'alat', label: 'Alat', href: '/alat' },
        { key: 'proyek', label: 'Proyek', href: '/proyek' },
        { key: 'tentang', label: 'Tentang', href: '/tentang' },
        { key: 'kontak', label: 'Kontak', href: '/kontak' },
    ];

    return (
        <header className="bg-white text-slate-900 border-b border-slate-200/80 sticky top-0 z-50 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
                {/* Brand Logo */}
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="w-8 h-8 relative flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_0_10px_rgba(0,240,255,0.85)]">
                            <polygon points="40,30 60,20 80,30 80,50 60,60 40,50" fill="#00F0FF" />
                            <polygon points="120,30 140,20 160,30 160,50 140,60 120,50" fill="#00F0FF" />
                            <path d="M 60 40 H 140 L 100 110 L 80 80 L 120 140 L 100 170 L 60 110" stroke="#00F0FF" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <span className="text-xl font-black tracking-widest text-[#00F0FF] drop-shadow-[0_0_8px_rgba(0,240,255,0.6)]">
                        TECHNOVA
                    </span>
                </Link>

                {/* Desktop Navigation Links */}
                <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold text-slate-700">
                    {navLinks.map((item) => {
                        const isActive = active === item.key;
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={`transition ${
                                    isActive
                                        ? 'text-[#00F0FF] font-bold drop-shadow-[0_0_8px_rgba(0,240,255,0.4)]'
                                        : 'hover:text-cyan-600'
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Right Action Area: User Profile Dropdown if logged in, else Masuk & Daftar */}
                <div className="hidden sm:flex items-center gap-3">
                    {authUser ? (
                        <div className="relative">
                            <button
                                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                                className="flex items-center gap-2.5 py-1 pl-1 pr-2.5 hover:bg-slate-50 border border-slate-200/80 rounded-xl transition cursor-pointer"
                            >
                                {authUser.avatar ? (
                                    <img
                                        src={authUser.avatar}
                                        alt={authUser.name}
                                        className="w-7 h-7 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="w-7 h-7 rounded-full bg-[#0B1F3A] text-[#00F0FF] font-bold text-[11px] flex items-center justify-center">
                                        {initials}
                                    </div>
                                )}
                                <div className="text-left">
                                    <span className="text-xs font-bold text-slate-900 block leading-tight max-w-[130px] truncate">
                                        {authUser.name}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-medium block leading-tight">
                                        {authUser.role === 'Admin' ? 'Admin' : 'Peserta'}
                                    </span>
                                </div>
                                <svg
                                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {userDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50">
                                    <div className="px-4 py-2 border-b border-slate-100">
                                        <p className="text-xs font-bold text-slate-800 truncate">{authUser.name}</p>
                                        <p className="text-[11px] text-slate-400 truncate">{authUser.email}</p>
                                    </div>
                                    <Link
                                        href={portalHref}
                                        onClick={() => setUserDropdownOpen(false)}
                                        className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-semibold"
                                    >
                                        {portalLabel}
                                    </Link>
                                    {authUser.role !== 'Admin' && (
                                        <>
                                            <Link
                                                href="/kursus-saya"
                                                onClick={() => setUserDropdownOpen(false)}
                                                className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium"
                                            >
                                                Kursus Saya
                                            </Link>
                                            <Link
                                                href="/layanan-saya"
                                                onClick={() => setUserDropdownOpen(false)}
                                                className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium"
                                            >
                                                Layanan Saya
                                            </Link>
                                        </>
                                    )}
                                    <div className="border-t border-slate-100 my-1"></div>
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        onClick={() => setUserDropdownOpen(false)}
                                        className="w-full text-left block px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-semibold cursor-pointer"
                                    >
                                        Logout
                                    </Link>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="flex items-center gap-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 px-4 py-2 rounded-xl text-xs font-bold transition shadow-2xs"
                            >
                                <svg className="w-3.5 h-3.5 text-slate-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span>Masuk</span>
                            </Link>

                            <Link
                                href="/register"
                                className="bg-[#00F0FF] hover:bg-cyan-300 text-[#061426] px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs active:scale-95"
                            >
                                Daftar
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Hamburger Toggle */}
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="lg:hidden text-slate-700 p-1"
                    aria-label="Toggle Menu"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                    </svg>
                </button>
            </div>

            {/* Mobile Dropdown */}
            {mobileMenuOpen && (
                <div className="lg:hidden border-t border-slate-100 bg-white px-6 py-4 space-y-3 shadow-lg">
                    {navLinks.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`block text-sm font-semibold py-1.5 ${
                                active === item.key ? 'text-cyan-600 font-bold' : 'text-slate-700'
                            }`}
                        >
                            {item.label}
                        </Link>
                    ))}
                    <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
                        {authUser ? (
                            <>
                                <Link
                                    href={portalHref}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="w-1/2 text-center bg-[#061426] text-white py-2 rounded-xl text-xs font-bold"
                                >
                                    {portalLabel}
                                </Link>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="w-1/2 text-center border border-rose-200 text-rose-600 py-2 rounded-xl text-xs font-bold cursor-pointer"
                                >
                                    Logout
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="w-1/2 text-center border border-slate-200 py-2 rounded-xl text-xs font-bold"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="w-1/2 text-center bg-[#00F0FF] text-[#061426] py-2 rounded-xl text-xs font-bold"
                                >
                                    Daftar
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}

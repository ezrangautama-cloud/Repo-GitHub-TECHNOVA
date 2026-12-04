import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';

const WHATSAPP_NUMBER = '6289505252839';

export default function WhatsAppFloating() {
    const [pathname, setPathname] = useState(() =>
        typeof window !== 'undefined' ? window.location.pathname : '/'
    );
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState(
        'Halo Tim TECHNOVA, saya ingin berkonsultasi mengenai layanan/kursus.'
    );

    useEffect(() => {
        const removeListener = router.on('navigate', () => {
            setPathname(window.location.pathname);
            setOpen(false);
        });
        return () => {
            if (typeof removeListener === 'function') {
                removeListener();
            }
        };
    }, []);

    // Sembunyikan pada halaman Kontak (/kontak)
    if (pathname.startsWith('/kontak')) {
        return null;
    }

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        message.trim() || 'Halo Tim TECHNOVA'
    )}`;

    return (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 font-sans">
            {open && (
                <div className="w-80 bg-white border border-[#CFE0EE] rounded-2xl shadow-2xl overflow-hidden text-[#0A1D33]">
                    <div className="bg-[#071A2F] text-white px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#25D366]" />
                            <div>
                                <p className="text-xs font-bold leading-tight">Konsultasi WhatsApp</p>
                                <p className="text-[11px] text-[#AFC4D8]">TECHNOVA Support · 089505252839</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="text-slate-300 hover:text-white text-lg leading-none cursor-pointer"
                            aria-label="Tutup pop up WhatsApp"
                        >
                            &times;
                        </button>
                    </div>

                    <div className="p-4 space-y-3">
                        <label className="block text-[11px] font-semibold text-[#5A6B7F]">
                            Tulis pesan Anda:
                        </label>
                        <textarea
                            rows={3}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full bg-[#F4F8FC] border border-[#CFE0EE] rounded-xl p-2.5 text-xs text-[#0A1D33] focus:outline-none focus:border-[#25D366] resize-none"
                        />
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-xs"
                        >
                            <span>Kirim via WhatsApp</span>
                            <span>&rarr;</span>
                        </a>
                    </div>
                </div>
            )}

            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-label="Hubungi via WhatsApp"
                title="Chat WhatsApp TECHNOVA (089505252839)"
                className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
                <svg
                    viewBox="0 0 32 32"
                    fill="currentColor"
                    className="w-8 h-8"
                    aria-hidden="true"
                >
                    <path d="M16 3C8.82 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.93 12.93 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.62c-2.06 0-4.08-.55-5.84-1.6l-.42-.25-3.96 1.04 1.06-3.86-.27-.4A10.56 10.56 0 0 1 5.38 16C5.38 10.14 10.14 5.38 16 5.38S26.62 10.14 26.62 16 21.86 26.62 16 26.62zm5.8-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.88-1.76-2.2-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.55-.08-.16-.71-1.72-.98-2.35-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.55.08-.84.4-.29.32-1.11 1.08-1.11 2.64 0 1.56 1.14 3.07 1.3 3.28.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.14-1.51.26-.74.26-1.38.18-1.51-.07-.13-.29-.21-.61-.37z" />
                </svg>
            </button>
        </div>
    );
}

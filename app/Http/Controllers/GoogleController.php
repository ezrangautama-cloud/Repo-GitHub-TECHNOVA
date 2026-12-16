<?php

namespace App\Http\Controllers;

use App\Jobs\KirimEmailSelamatDatang;
use App\Models\User;
use App\Notifications\UserBaruNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;

class GoogleController extends Controller
{
    /**
     * Arahkan user ke halaman login Google OAuth.
     */
    public function redirect()
    {
        if (empty(config('services.google.client_id')) || empty(config('services.google.client_secret'))) {
            return redirect()->route('login')
                ->with('error', 'Sign in with Google belum dikonfigurasi. Lengkapi GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET pada file .env.');
        }

        return Socialite::driver('google')->redirect();
    }

    /**
     * Google mengembalikan user ke callback setelah login berhasil.
     */
    public function callback(Request $request)
    {
        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (\Throwable $e) {
            return redirect()->route('login')
                ->with('error', 'Login dengan Google gagal atau dibatalkan. Silakan coba lagi.');
        }

        // Cari user berdasarkan google_id atau email jika sebelumnya sudah terdaftar
        $user = User::where('google_id', $googleUser->getId())
            ->orWhere('email', $googleUser->getEmail())
            ->first();

        $userBaru = false;

        if (! $user) {
            // Pengguna baru -> buat akun (email sudah terverifikasi oleh Google)
            $user = User::create([
                'name' => $googleUser->getName(),
                'email' => $googleUser->getEmail(),
                'google_id' => $googleUser->getId(),
                'avatar' => $googleUser->getAvatar(),
                'role' => 'Customer',
            ]);
            $user->forceFill([
                'email_verified_at' => now(),
            ])->save();
            $userBaru = true;
        } else {
            // Sudah terdaftar -> update google_id, avatar, dan pastikan email terverifikasi
            $user->forceFill([
                'google_id' => $googleUser->getId(),
                'avatar' => $googleUser->getAvatar(),
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        }

        // Autentikasikan pengguna ke sesi Laravel
        Auth::login($user, remember: true);
        $request->session()->regenerate();

        // Khusus user baru: kirim email selamat datang & notifikasi admin
        if ($userBaru) {
            try {
                KirimEmailSelamatDatang::dispatch($user);

                $admin = User::where('role', 'Admin')->first();
                $admin?->notify(new UserBaruNotification($user));
            } catch (\Throwable $th) {
                // Abaikan error queue/mail pada mode lokal/dev
            }
        }

        $target = $user->isAdmin() ? route('admin.kursus') : route('dashboard');

        // Pastikan url.intended tidak mengarah ke URL callback Google atau domain lain
        $intended = $request->session()->get('url.intended');
        if ($intended && ! str_contains($intended, '/auth/google')) {
            return redirect()->intended($target)->with('success', 'Selamat datang, '.$user->name.'!');
        }

        return redirect()->to($target)
            ->with('success', 'Selamat datang, '.$user->name.'!');
    }
}

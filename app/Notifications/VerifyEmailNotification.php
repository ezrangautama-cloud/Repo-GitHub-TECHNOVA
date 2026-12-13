<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Notifications\Messages\MailMessage;

class VerifyEmailNotification extends VerifyEmail
{
    /**
     * Build the mail representation of the email verification notification.
     */
    protected function buildMailMessage($url): MailMessage
    {
        return (new MailMessage)
            ->subject('Verifikasi Alamat Email Anda - TECHNOVA')
            ->greeting('Halo,')
            ->line('Terima kasih telah mendaftar di TECHNOVA. Silakan klik tombol di bawah ini untuk memverifikasi alamat email Anda dan mengaktifkan akun.')
            ->action('Verifikasi Alamat Email', $url)
            ->line('Tautan verifikasi ini berlaku selama 60 menit.')
            ->line('Jika Anda tidak merasa membuat akun di TECHNOVA, Anda dapat mengabaikan email ini.');
    }
}

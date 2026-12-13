<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ResetPasswordNotification extends Notification
{
    /**
     * Create a notification instance.
     */
    public function __construct(
        public readonly string $token
    ) {}

    /**
     * Get the notification's channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Build the mail representation of the password reset notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $resetUrl = url(route('password.reset', [
            'token' => $this->token,
            'email' => $notifiable->getEmailForPasswordReset(),
        ], false));

        $expireMinutes = config('auth.passwords.'.config('auth.defaults.passwords').'.expire', 60);

        return (new MailMessage)
            ->subject('Tautan Pemulihan Kata Sandi - TECHNOVA')
            ->greeting('Halo,')
            ->line('Kami menerima permintaan untuk mengatur ulang kata sandi akun TECHNOVA Anda.')
            ->action('Atur Ulang Kata Sandi', $resetUrl)
            ->line("Tautan pemulihan kata sandi ini akan kedaluwarsa dalam {$expireMinutes} menit.")
            ->line('Jika Anda tidak mengajukan permintaan pengaturan ulang kata sandi, tidak perlu melakukan tindakan apa pun.');
    }
}

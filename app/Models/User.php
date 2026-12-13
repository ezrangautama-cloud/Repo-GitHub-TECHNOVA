<?php

namespace App\Models;

use App\Notifications\ResetPasswordNotification;
use App\Notifications\VerifyEmailNotification;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'role', 'no_whatsapp', 'google_id', 'avatar'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * menentukan apakah user adalah administrator.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'Admin';
    }

    /**
     * menentukan apakah user adalah customer.
     */
    public function isCustomer(): bool
    {
        return $this->role === 'Customer';
    }

    /**
     * product access untuk user.
     */
    public function aksesProduks()
    {
        return $this->hasMany(AksesProduk::class, 'id_user');
    }

    /**
     * pesan lead yang dikirimkan user.
     */
    public function pesanLeads()
    {
        return $this->hasMany(PesanLead::class, 'id_user');
    }

    /**
     * riwayat transaksi yang dilakukan user.
     */
    public function transaksis()
    {
        return $this->hasMany(Transaksi::class, 'id_user');
    }

    /**
     * Kirim notifikasi verifikasi email dalam bahasa Indonesia.
     */
    public function sendEmailVerificationNotification(): void
    {
        $this->notify(new VerifyEmailNotification);
    }

    /**
     * Kirim notifikasi tautan pemulihan kata sandi dalam bahasa Indonesia.
     */
    public function sendPasswordResetNotification(#[\SensitiveParameter] $token): void
    {
        $this->notify(new ResetPasswordNotification((string) $token));
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}

<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Admin
        $admin = User::updateOrCreate(
            ['email' => 'admin@technova.id'],
            [
                'name' => 'Admin Technova',
                'password' => Hash::make('password'),
                'role' => 'Admin',
                'no_whatsapp' => '081234567890',
            ]
        );
        if (! $admin->hasVerifiedEmail()) {
            $admin->forceFill(['email_verified_at' => now()])->save();
        }

        // Customer
        $customer = User::updateOrCreate(
            ['email' => 'user@technova.id'],
            [
                'name' => 'Mahasiswa Teknik',
                'password' => Hash::make('password'),
                'role' => 'Customer',
                'no_whatsapp' => '089876543210',
            ]
        );
        if (! $customer->hasVerifiedEmail()) {
            $customer->forceFill(['email_verified_at' => now()])->save();
        }
    }
}

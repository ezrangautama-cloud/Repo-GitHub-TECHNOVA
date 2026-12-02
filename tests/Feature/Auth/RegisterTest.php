<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class RegisterTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_page_loads_successfully(): void
    {
        $response = $this->get('/register');

        $response->assertOk();
    }

    public function test_forgot_password_page_loads_successfully(): void
    {
        $response = $this->get('/forgot-password');

        $response->assertOk();
    }

    public function test_user_can_register_via_web_form(): void
    {
        $response = $this->post('/register', [
            'name' => 'Budi Santoso',
            'email' => 'budi.santoso@technova.id',
            'no_whatsapp' => '081234567890',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('dashboard'));

        $this->assertDatabaseHas('users', [
            'name' => 'Budi Santoso',
            'email' => 'budi.santoso@technova.id',
            'role' => 'Customer',
        ]);

        $this->assertTrue(Auth::check());
        $this->assertEquals('budi.santoso@technova.id', Auth::user()->email);
    }

    public function test_landing_page_shares_authenticated_user_via_inertia_middleware(): void
    {
        $guestResponse = $this->get('/');
        $guestResponse->assertOk();
        $guestResponse->assertInertia(fn ($page) => $page
            ->component('Welcome')
            ->where('auth.user', null)
        );

        $user = \App\Models\User::create([
            'name' => 'Salwa Test',
            'email' => 'salwa.test@technova.id',
            'password' => bcrypt('password123'),
            'role' => 'Customer',
        ]);

        $authResponse = $this->actingAs($user)->get('/');
        $authResponse->assertOk();
        $authResponse->assertInertia(fn ($page) => $page
            ->component('Welcome')
            ->where('auth.user.email', 'salwa.test@technova.id')
            ->where('auth.user.name', 'Salwa Test')
        );
    }
}

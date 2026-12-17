<?php

use App\Http\Controllers\AdminProductPageController;
use App\Http\Controllers\GoogleController;
use App\Http\Requests\RegisterRequest;
use App\Models\PesanLead;
use App\Models\Produk;
use App\Models\Transaksi;
use App\Models\User;
use App\Services\MidtransService;
use App\Services\WhatsAppService;
use App\Support\ProductDetailFormatter;
use Illuminate\Auth\Events\Registered;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome');
});

Route::get('/login', function () {
    return Inertia::render('Auth/Login', [
        'error' => session('error'),
        'success' => session('success'),
    ]);
})->name('login');

Route::post('/login', function (Request $request) {
    $credentials = $request->validate([
        'username' => 'required',
        'password' => 'required',
    ], [
        'username.required' => 'Email atau username wajib diisi.',
        'password.required' => 'Kata sandi wajib diisi.',
    ]);

    $user = User::where('email', $credentials['username'])
        ->orWhere('name', $credentials['username'])
        ->first();

    if ($user && Hash::check($credentials['password'], $user->password)) {
        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        if (! $user->hasVerifiedEmail()) {
            return redirect()->route('verification.notice')
                ->with('status', 'Akun Anda belum diverifikasi. Silakan periksa email Anda untuk tautan verifikasi.');
        }

        $target = $user->isAdmin() ? route('admin.kursus') : route('dashboard');

        return redirect()->intended($target)->with('success', 'Selamat datang kembali, '.$user->name.'!');
    }

    return back()->with('error', 'Email/Username atau kata sandi yang Anda masukkan salah!')->withInput();
});

Route::get('/register', function () {
    return Inertia::render('Auth/Register', [
        'error' => session('error'),
    ]);
})->name('register');

Route::post('/register', function (RegisterRequest $request) {
    $validated = $request->validated();

    $user = User::create([
        'name' => $validated['name'],
        'email' => $validated['email'],
        'no_whatsapp' => $validated['no_whatsapp'] ?? null,
        'password' => Hash::make($validated['password']),
        'role' => 'Customer',
    ]);

    event(new Registered($user));

    Auth::login($user);
    $request->session()->regenerate();

    return redirect()->route('verification.notice')
        ->with('success', 'Pendaftaran berhasil! Kami telah mengirimkan tautan verifikasi ke email '.$user->email.'.');
})->name('register.post');

Route::get('/forgot-password', function () {
    return Inertia::render('Auth/ForgotPassword', [
        'status' => session('status'),
        'error' => session('error'),
    ]);
})->name('password.request');

Route::post('/forgot-password', function (Request $request) {
    $validated = $request->validate([
        'email' => ['required', 'string', 'email', 'max:150'],
    ], [
        'email.required' => 'Alamat email wajib diisi.',
        'email.email' => 'Format alamat email tidak valid.',
    ]);

    $user = User::where('email', $validated['email'])->first();

    if ($user !== null) {
        $token = Password::createToken($user);
        $user->sendPasswordResetNotification($token);
    }

    return back()->with('status', 'Tautan pemulihan kata sandi telah dikirim jika email Anda terdaftar.');
})->middleware('throttle:6,1')->name('password.email');

Route::get('/reset-password/{token}', function (Request $request, string $token) {
    return Inertia::render('Auth/ResetPassword', [
        'token' => $token,
        'email' => (string) $request->query('email', ''),
        'error' => session('error'),
    ]);
})->name('password.reset');

Route::post('/reset-password', function (Request $request) {
    $validated = $request->validate([
        'token' => ['required', 'string'],
        'email' => ['required', 'string', 'email', 'max:150'],
        'password' => ['required', 'string', 'min:8', 'confirmed'],
    ], [
        'token.required' => 'Token pemulihan kata sandi tidak ditemukan.',
        'email.required' => 'Alamat email wajib diisi.',
        'email.email' => 'Format alamat email tidak valid.',
        'password.required' => 'Kata sandi baru wajib diisi.',
        'password.min' => 'Kata sandi baru minimal 8 karakter.',
        'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
    ]);

    $user = User::where('email', $validated['email'])->first();

    if ($user === null || ! Password::tokenExists($user, $validated['token'])) {
        return back()->with('error', 'Token pemulihan kata sandi tidak valid atau sudah kedaluwarsa.')->withInput();
    }

    $user->forceFill([
        'password' => Hash::make($validated['password']),
        'remember_token' => Str::random(60),
    ])->save();

    Password::deleteToken($user);
    $user->tokens()->delete();

    return redirect()->route('login')
        ->with('success', 'Kata sandi Anda berhasil diperbarui. Silakan masuk dengan kata sandi baru.');
})->name('password.update');

Route::post('/logout', function (Request $request) {
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();

    return redirect()->route('login')->with('success', 'Anda telah berhasil logout dari sistem.');
})->name('logout');

// Email Verification Routes
Route::middleware('auth')->group(function () {
    Route::get('/email/verify', function (Request $request) {
        $user = $request->user();

        if ($user->hasVerifiedEmail()) {
            return redirect()->route($user->isAdmin() ? 'admin.kursus' : 'dashboard');
        }

        return Inertia::render('Auth/VerifyEmail', [
            'email' => $user->email,
            'status' => session('status'),
            'success' => session('success'),
        ]);
    })->name('verification.notice');

    Route::get('/email/verify/{id}/{hash}', function (EmailVerificationRequest $request) {
        $request->fulfill();
        $user = $request->user();

        $target = $user->isAdmin() ? route('admin.kursus') : route('dashboard');

        return redirect()->intended($target)
            ->with('success', 'Alamat email Anda berhasil diverifikasi! Selamat datang di TECHNOVA.');
    })->middleware(['signed', 'throttle:6,1'])->name('verification.verify');

    Route::post('/email/verification-notification', function (Request $request) {
        $user = $request->user();

        if ($user->hasVerifiedEmail()) {
            return redirect()->intended($user->isAdmin() ? route('admin.kursus') : route('dashboard'));
        }

        $user->sendEmailVerificationNotification();

        return back()->with('status', 'Tautan verifikasi baru telah dikirim ke alamat email Anda.');
    })->middleware('throttle:6,1')->name('verification.send');
});

// Google SSO Authentication
Route::middleware('guest')->group(function () {
    Route::get('/auth/google', [GoogleController::class, 'redirect'])->name('google.redirect');
    Route::get('/auth/google/callback', [GoogleController::class, 'callback'])->name('google.callback');
});

// Authenticated & Verified Participant Portal Routes
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');

    Route::get('/profil', function (Request $request) {
        $user = $request->user();

        return Inertia::render('Profil', [
            'profileStats' => [
                'unlocked_count' => $user->aksesProduks()->where('status_akses', 'Unlocked')->count(),
                'transactions_count' => $user->transaksis()->count(),
                'service_requests_count' => PesanLead::where(function ($q) use ($user) {
                    $q->where('id_user', $user->id);
                    if (! empty($user->email)) {
                        $q->orWhere('email', $user->email);
                    }
                })->count(),
            ],
        ]);
    })->name('profil');

    Route::get('/kursus-saya', function (Request $request) {
        $user = $request->user();

        $unlockedProducts = Produk::with('kategori')
            ->withCount('materis')
            ->whereHas('aksesProduks', function ($q) use ($user) {
                $q->where('id_user', $user->id)
                    ->where('status_akses', 'Unlocked');
            })
            ->latest()
            ->get()
            ->each(fn (Produk $p) => $p->makeHidden('file_url'));

        $courses = $unlockedProducts->filter(
            fn (Produk $p): bool => $p->kategori?->nama_kategori === 'Courses'
        )->values();

        $digitalProducts = $unlockedProducts->filter(
            fn (Produk $p): bool => $p->kategori?->nama_kategori === 'Digital Products'
        )->values();

        $projects = $unlockedProducts->filter(
            fn (Produk $p): bool => $p->kategori?->nama_kategori === 'Projects'
        )->map(function (Produk $p): array {
            return [
                'id' => $p->id,
                'judul_proyek' => $p->nama_produk,
                'kategori' => 'Projects',
                'level' => $p->level,
                'format' => $p->format,
                'deskripsi' => $p->deskripsi,
                'download_url' => url("/api/projects/{$p->id}/download"),
            ];
        })->values();

        return Inertia::render('KursusSaya', [
            'initialCourses' => $courses,
            'initialProducts' => $digitalProducts,
            'initialProjects' => $projects,
        ]);
    })->name('kursus-saya');

    Route::get('/kursus-saya/materi', function (Request $request) {
        $user = $request->user();
        $courseId = $request->query('course_id');
        $lessonId = $request->query('lesson_id');

        $course = null;
        if (is_numeric($courseId)) {
            $course = Produk::with('materis')
                ->where('id', (int) $courseId)
                ->whereHas('kategori', fn ($q) => $q->where('nama_kategori', 'Courses'))
                ->firstOrFail();
        } else {
            $course = Produk::with('materis')
                ->whereHas('kategori', fn ($q) => $q->where('nama_kategori', 'Courses'))
                ->whereHas('aksesProduks', function ($q) use ($user) {
                    $q->where('id_user', $user->id)
                        ->where('status_akses', 'Unlocked');
                })
                ->first();
        }

        if ($course === null) {
            return Inertia::render('MateriBelajar', [
                'initialCourse' => null,
                'initialLessons' => [],
                'initialLessonId' => null,
                'hasCourseAccess' => false,
            ]);
        }

        $isUnlocked = ProductDetailFormatter::resolveAccess($user, $course)['is_unlocked'];
        $lessonsCollection = collect(ProductDetailFormatter::formatMateris($course, $isUnlocked, true));

        $selectedLesson = is_numeric($lessonId)
            ? $lessonsCollection->firstWhere('id', (int) $lessonId)
            : $lessonsCollection->first();

        $canAccessSelected = $isUnlocked || (bool) ($selectedLesson['is_preview'] ?? false);
        if (! $canAccessSelected) {
            abort(403, 'Akses ditolak. Anda belum memiliki akses ke kursus ini.');
        }

        $courseData = [
            'id' => $course->id,
            'nama_produk' => $course->nama_produk,
            'level' => $course->level,
            'format' => $course->format,
            'deskripsi' => $course->deskripsi,
            'video_url' => $isUnlocked ? $course->file_url : null,
            'pdf_download_url' => ProductDetailFormatter::formatDetail($course, $user, 'course')['pdf_download_url'],
        ];

        return Inertia::render('MateriBelajar', [
            'initialCourse' => $courseData,
            'initialLessons' => $lessonsCollection->values()->all(),
            'initialLessonId' => $selectedLesson['id'] ?? null,
            'hasCourseAccess' => $isUnlocked,
        ]);
    })->name('kursus-saya.materi');

    Route::get('/layanan-saya', function (Request $request) {
        $user = $request->user();

        $myRequests = PesanLead::with('responder:id,name,email')
            ->where(function ($q) use ($user) {
                $q->where('id_user', $user->id);
                if (! empty($user->email)) {
                    $q->orWhere('email', $user->email);
                }
            })
            ->latest()
            ->get();

        return Inertia::render('LayananSaya', [
            'initialRequests' => $myRequests,
        ]);
    })->name('layanan-saya');

    Route::get('/permintaan-layanan', function () {
        return redirect()->route('layanan-saya');
    });

    Route::get('/notifikasi', function () {
        return redirect()->route('profil');
    });

    // Checkout Flow (Protected by auth & verified email)
    Route::get('/checkout', function () {
        $productId = request()->query('product_id');

        return redirect()->route('checkout.qris', $productId ? ['product_id' => $productId] : []);
    })->name('checkout.ringkasan');

    Route::get('/checkout/qris', function (Request $request) {
        $user = $request->user();
        $productId = $request->query('product_id');
        $orderIdQuery = $request->query('order_id');
        $txStatusQuery = (string) $request->query('transaction_status', '');

        if (is_string($orderIdQuery) && $orderIdQuery !== '' && in_array($txStatusQuery, ['settlement', 'capture'], true)) {
            return redirect()->route('checkout.sukses', array_filter([
                'order_id' => $orderIdQuery,
                'product_id' => $productId,
            ]));
        }

        $product = is_numeric($productId)
            ? Produk::with('kategori')
                ->where('id', (int) $productId)
                ->whereHas('kategori', fn ($q) => $q->whereIn('nama_kategori', ['Courses', 'Digital Products', 'Projects']))
                ->first()
            : null;

        if ($product !== null && ! $user->isAdmin()) {
            $alreadyUnlocked = $user->aksesProduks()
                ->where('id_produk', $product->id)
                ->where('status_akses', 'Unlocked')
                ->exists();

            if ($alreadyUnlocked) {
                return redirect()->route('kursus-saya')
                    ->with('success', 'Anda sudah memiliki akses penuh ke '.$product->nama_produk.'.');
            }
        }

        $product?->makeHidden(['file_url', 'pdf_url']);

        return Inertia::render('Checkout/Qris', [
            'product' => $product,
            'midtrans' => [
                'client_key' => config('midtrans.client_key'),
                'snap_js_url' => config('midtrans.snap_js_url'),
                'is_configured' => ! empty(config('midtrans.server_key')) && ! empty(config('midtrans.client_key')),
            ],
        ]);
    })->name('checkout.qris');

    Route::get('/checkout/sukses', function (Request $request) {
        $user = $request->user();
        $productId = $request->query('product_id');
        $orderId = $request->query('order_id');

        $product = is_numeric($productId)
            ? Produk::with('kategori')->find((int) $productId)?->makeHidden(['file_url', 'pdf_url'])
            : null;

        $transaction = null;
        if (is_string($orderId) && $orderId !== '') {
            $trxQuery = Transaksi::with([
                'user:id,name,email,no_whatsapp',
                'detailTransaksis.produk.kategori',
            ])->where('order_id', $orderId);

            if (! $user->isAdmin()) {
                $trxQuery->where('id_user', $user->id);
            }

            $trx = $trxQuery->first();
            if ($trx !== null) {
                if (! $trx->isSuccess() && ! empty(config('midtrans.server_key'))) {
                    try {
                        $trx = app(MidtransService::class)->syncTransactionStatus($trx);
                    } catch (Throwable) {
                        // Tetap tampilkan data transaksi terbaru dari DB bila Midtrans API tidak dapat dijangkau
                    }
                }

                $trx->detailTransaksis->each(function ($detail) {
                    $detail->produk?->makeHidden(['file_url', 'pdf_url']);
                });
                $transaction = $trx;
            }
        }

        return Inertia::render('Checkout/Sukses', [
            'product' => $product,
            'orderId' => $orderId,
            'initialTransaction' => $transaction,
        ]);
    })->name('checkout.sukses');
});

Route::get('/pengaturan', function () {
    return redirect()->route('admin.pengaturan');
})->middleware(['auth', 'admin']);

// Public Catalog Routes
Route::get('/kursus', function () {
    $courses = Produk::with('kategori')
        ->whereHas('kategori', fn ($q) => $q->where('nama_kategori', 'Courses'))
        ->latest()
        ->get()
        ->each(fn (Produk $c) => $c->makeHidden(['file_url', 'pdf_url']));

    return Inertia::render('Kursus', [
        'initialCourses' => $courses,
    ]);
})->name('kursus');

Route::get('/proyek', function () {
    $projects = Produk::with('kategori')
        ->whereHas('kategori', fn ($q) => $q->where('nama_kategori', 'Projects'))
        ->latest()
        ->get()
        ->each(fn (Produk $p) => $p->makeHidden(['file_url', 'pdf_url']));

    return Inertia::render('Proyek', [
        'initialProjects' => $projects,
    ]);
})->name('proyek');

Route::get('/proyek/{id}', function (Request $request, $id) {
    $project = is_numeric($id)
        ? Produk::with(['kategori', 'materis'])
            ->where('id', (int) $id)
            ->whereHas('kategori', fn ($q) => $q->where('nama_kategori', 'Projects'))
            ->first()
        : null;

    if ($project === null) {
        abort(404, 'Proyek tidak ditemukan.');
    }

    return Inertia::render('Proyek/Detail', [
        'id' => $project->id,
        'initialProject' => ProductDetailFormatter::formatDetail($project, $request->user(), 'project'),
    ]);
})->whereNumber('id')->name('proyek.show');

Route::get('/produk-digital', function () {
    $products = Produk::with('kategori')
        ->whereHas('kategori', fn ($q) => $q->where('nama_kategori', 'Digital Products'))
        ->latest()
        ->get()
        ->each(fn (Produk $p) => $p->makeHidden(['file_url', 'pdf_url']));

    return Inertia::render('ProdukDigital', [
        'initialProducts' => $products,
    ]);
})->name('produk-digital');

Route::get('/tentang', function () {
    return Inertia::render('About');
})->name('tentang');

Route::get('/kontak', function (Request $request) {
    $whatsAppService = app(WhatsAppService::class);
    $services = Produk::whereHas('kategori', function ($q) {
        $q->whereNotIn('nama_kategori', ['Digital Products', 'Courses', 'Projects']);
    })
        ->orderBy('nama_produk')
        ->get(['id', 'nama_produk'])
        ->map(fn (Produk $s): array => [
            'id' => $s->id,
            'nama_produk' => $s->nama_produk,
        ]);

    return Inertia::render('Contact', [
        'whatsappNumber' => $whatsAppService->getTargetNumber(),
        'quickWhatsappUrl' => $whatsAppService->buildWhatsAppUrl('Halo Tim TECHNOVA, saya ingin berkonsultasi mengenai layanan dan proyek.'),
        'initialTopic' => $request->query('topik'),
        'initialService' => $request->query('layanan'),
        'serviceOptions' => $services,
    ]);
})->name('kontak');

Route::get('/layanan', function () {
    $services = Produk::with('kategori')
        ->whereHas('kategori', function ($q) {
            $q->whereNotIn('nama_kategori', ['Digital Products', 'Courses', 'Projects']);
        })
        ->latest()
        ->get()
        ->each(fn (Produk $s) => $s->makeHidden(['file_url', 'pdf_url']));

    return Inertia::render('Layanan', [
        'initialServices' => $services,
    ]);
})->name('layanan');

// Engineering Calculators (Section 6)
Route::get('/alat', function () {
    return Inertia::render('Kalkulator/Index');
})->name('alat.index');

Route::get('/alat/daya-listrik', function () {
    return Inertia::render('Kalkulator/DayaListrik');
})->name('alat.daya-listrik');

Route::get('/alat/plts', function () {
    return Inertia::render('Kalkulator/Plts', [
        'initialEnergi' => (float) request()->query('energi', 7.3),
        'initialBeban' => (int) request()->query('beban', 600),
    ]);
})->name('alat.plts');

Route::get('/alat/resistor-led', function () {
    return Inertia::render('Kalkulator/ResistorLed');
})->name('alat.resistor-led');

// Course and Product Detail Routes
Route::get('/kursus/pengantar-iot', function (Request $request) {
    $course = Produk::with(['kategori', 'materis'])
        ->where('nama_produk', 'Pengantar IoT')
        ->first();

    $formatted = $course !== null
        ? ProductDetailFormatter::formatDetail($course, $request->user(), 'course')
        : null;

    return Inertia::render('Admin/ProdukDetail', [
        'course' => $formatted,
        'initialIsUnlocked' => (bool) ($formatted['is_unlocked'] ?? false),
    ]);
})->name('kursus.detail');

Route::get('/kursus/{id}', function (Request $request, $id) {
    $course = $id === 'pengantar-iot'
        ? Produk::with(['kategori', 'materis'])->where('nama_produk', 'Pengantar IoT')->first()
        : (is_numeric($id)
            ? Produk::with(['kategori', 'materis'])
                ->where('id', (int) $id)
                ->whereHas('kategori', fn ($q) => $q->where('nama_kategori', 'Courses'))
                ->first()
            : null);

    $formatted = $course !== null
        ? ProductDetailFormatter::formatDetail($course, $request->user(), 'course')
        : null;

    return Inertia::render('Admin/ProdukDetail', [
        'course' => $formatted,
        'initialIsUnlocked' => (bool) ($formatted['is_unlocked'] ?? false),
    ]);
})->name('kursus.show');

Route::get('/produk-digital/{id}', function (Request $request, $id) {
    $product = is_numeric($id)
        ? Produk::with(['kategori', 'materis'])
            ->where('id', (int) $id)
            ->whereHas('kategori', fn ($q) => $q->where('nama_kategori', 'Digital Products'))
            ->first()
        : null;

    return Inertia::render('ProdukDigital/Detail', [
        'id' => is_numeric($id) ? (int) $id : null,
        'initialProduct' => $product !== null
            ? ProductDetailFormatter::formatDetail($product, $request->user(), 'digital')
            : null,
    ]);
})->name('produk-digital.detail');

Route::get('/produk/pengantar-iot', function (Request $request) {
    $course = Produk::with(['kategori', 'materis'])
        ->where('nama_produk', 'Pengantar IoT')
        ->first();

    $formatted = $course !== null
        ? ProductDetailFormatter::formatDetail($course, $request->user(), 'course')
        : null;

    return Inertia::render('Admin/ProdukDetail', [
        'course' => $formatted,
        'initialIsUnlocked' => (bool) ($formatted['is_unlocked'] ?? false),
    ]);
})->name('produk.detail');

Route::get('/detail-produk', function () {
    return Inertia::render('Admin/ProdukDetail');
});

// Admin Console Routes (Protected by auth & admin middleware)
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', function () {
        return redirect()->route('admin.kursus');
    });

    Route::get('/kursus', function () {
        return Inertia::render('Admin/Kursus');
    })->name('kursus');

    Route::get('/kursus/tambah', [AdminProductPageController::class, 'create'])
        ->defaults('type', 'kursus')
        ->name('kursus.create');

    Route::get('/kursus/{id}/edit', [AdminProductPageController::class, 'edit'])
        ->defaults('type', 'kursus')
        ->whereNumber('id')
        ->name('kursus.edit');

    Route::get('/materi', function () {
        return Inertia::render('Admin/Materi');
    })->name('materi');

    Route::get('/prospek', function () {
        return Inertia::render('Admin/Prospek');
    })->name('prospek');

    Route::get('/profil', function () {
        return Inertia::render('Admin/Profil');
    })->name('profil');

    Route::get('/pengaturan', function () {
        return Inertia::render('Admin/Pengaturan');
    })->name('pengaturan');

    Route::get('/produk-detail', function () {
        return Inertia::render('Admin/ProdukDetail');
    })->name('produk-detail');

    Route::get('/produk-digital', function () {
        return Inertia::render('Admin/ProdukDigital');
    })->name('produk-digital');

    Route::get('/produk-digital/tambah', [AdminProductPageController::class, 'create'])
        ->defaults('type', 'produk-digital')
        ->name('produk-digital.create');

    Route::get('/produk-digital/{id}/edit', [AdminProductPageController::class, 'edit'])
        ->defaults('type', 'produk-digital')
        ->whereNumber('id')
        ->name('produk-digital.edit');

    Route::get('/proyek', function () {
        return Inertia::render('Admin/Proyek');
    })->name('proyek');

    Route::get('/proyek/tambah', [AdminProductPageController::class, 'create'])
        ->defaults('type', 'proyek')
        ->name('proyek.create');

    Route::get('/proyek/{id}/edit', [AdminProductPageController::class, 'edit'])
        ->defaults('type', 'proyek')
        ->whereNumber('id')
        ->name('proyek.edit');

    Route::post('/produk/simpan', [AdminProductPageController::class, 'store'])
        ->name('produk.store');

    Route::post('/produk/{id}/update', [AdminProductPageController::class, 'update'])
        ->whereNumber('id')
        ->name('produk.update');

    Route::get('/produk/{type}/{id}/pdf', [AdminProductPageController::class, 'downloadPdf'])
        ->whereIn('type', ['kursus', 'produk-digital', 'proyek'])
        ->whereNumber('id')
        ->name('produk.pdf');

    Route::get('/pesanan', function () {
        return Inertia::render('Admin/Pesanan');
    })->name('pesanan');

    Route::get('/konsultasi', function () {
        return Inertia::render('Admin/Konsultasi');
    })->name('konsultasi');

    // Fallbacks for other sidebar menu links in development
    Route::get('/{menu}', function ($menu) {
        if ($menu === 'kursus') {
            return Inertia::render('Admin/Kursus');
        }
        if ($menu === 'produk-digital') {
            return Inertia::render('Admin/ProdukDigital');
        }
        if ($menu === 'proyek') {
            return Inertia::render('Admin/Proyek');
        }
        if ($menu === 'pesanan') {
            return Inertia::render('Admin/Pesanan');
        }
        if ($menu === 'konsultasi') {
            return Inertia::render('Admin/Konsultasi');
        }
        if ($menu === 'prospek') {
            return Inertia::render('Admin/Prospek');
        }
        if ($menu === 'profil') {
            return Inertia::render('Admin/Profil');
        }
        if ($menu === 'pengaturan') {
            return Inertia::render('Admin/Pengaturan');
        }
        if ($menu === 'produk-detail') {
            return Inertia::render('Admin/ProdukDetail');
        }

        return redirect()->route('admin.kursus');
    });
});

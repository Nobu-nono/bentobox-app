<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\CutoffPenaltyController;
use App\Http\Controllers\DeliveryScheduleController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\SubscriptionController;
use App\Models\CutoffPenalty;
use App\Models\DeliverySchedule;
use App\Models\Menu;
use App\Models\Subscription;
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function (Request $request) {
    $user = $request->user();
    $isAdmin = in_array($user->role, ['admin', 'manager']);
    $isCourier = $user->role === 'courier';

    if ($isAdmin) {
        $stats = [
            'menusCount' => Menu::count(),
            'activeSubscriptions' => Subscription::where('status', 'active')->count(),
            'todayDeliveries' => DeliverySchedule::whereDate('delivery_date', today())
                ->where('status', '!=', 'cancelled')
                ->count(),
            'unsettledPenalties' => CutoffPenalty::where('is_settled', false)->count(),
        ];
    } elseif ($isCourier) {
        $stats = [
            'readyDeliveries' => DeliverySchedule::where('status', 'ready')->count(),
            'todayDeliveries' => DeliverySchedule::whereDate('delivery_date', today())
                ->whereIn('status', ['scheduled', 'preparing', 'ready'])
                ->count(),
            'deliveredTotal' => DeliverySchedule::where('status', 'delivered')->count(),
        ];
    } else {
        $stats = [
            'activeSubscriptions' => Subscription::where('user_id', $user->id)
                ->where('status', 'active')
                ->count(),
            'pendingPayments' => Subscription::where('user_id', $user->id)
                ->where('status', 'pending')
                ->count(),
            'upcomingDeliveries' => DeliverySchedule::whereHas('subscription', fn ($q) => $q->where('user_id', $user->id))
                ->whereDate('delivery_date', '>=', today())
                ->whereIn('status', ['scheduled', 'preparing', 'ready'])
                ->count(),
            'unsettledPenalties' => CutoffPenalty::where('user_id', $user->id)
                ->where('is_settled', false)
                ->count(),
        ];
    }

    return Inertia::render('Dashboard', [
        'stats' => $stats,
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('menus', [MenuController::class, 'index'])->name('menus.index');

    Route::middleware('role:admin,manager')->group(function () {
        Route::post('/menus', [MenuController::class, 'store'])->name('menus.store');
        Route::put('/menus/{menu}', [MenuController::class, 'update'])->name('menus.update');
        Route::delete('/menus/{menu}', [MenuController::class, 'destroy'])->name('menus.destroy');
    });

    Route::resource('subscriptions', SubscriptionController::class);
    Route::resource('delivery-schedules', DeliveryScheduleController::class);
    Route::resource('payments', PaymentController::class);
    Route::resource('cutoff-penalties', CutoffPenaltyController::class);

    Route::post('/delivery-schedules/{deliverySchedule}/cancel', [DeliveryScheduleController::class, 'cancel'])
        ->name('delivery-schedules.cancel');
    Route::post('/payments/{payment}/confirm', [PaymentController::class, 'confirm'])
        ->name('payments.confirm');
});

require __DIR__.'/auth.php';

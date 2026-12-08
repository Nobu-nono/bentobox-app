<?php

namespace App\Http\Controllers;

use App\Models\DeliverySchedule;
use App\Models\Menu;
use App\Models\Subscription;
use App\Rules\MongoExists;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SubscriptionController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $canManage = in_array($user->role, ['admin', 'manager']);

        $query = Subscription::with(['user', 'deliverySchedules.menu', 'payment'])
            ->latest();

        if (!$canManage) {
            $query->where('user_id', $user->id);
        }

        return Inertia::render('Subscriptions/Index', [
            'subscriptions' => $query->get(),
            'canManage' => $canManage,
        ]);
    }

    public function create(Request $request)
    {
        $menus = Menu::where('is_available', true)->latest()->get();

        return Inertia::render('Subscriptions/Create', [
            'menus' => $menus,
            'selectedMenuId' => $request->query('menu_id') ?: null,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'menu_id'        => ['required', new MongoExists(Menu::class, 'Menu yang dipilih tidak ditemukan.')],
            'package_name'   => 'required|string|max:100',
            'duration_days'  => 'required|integer|in:5,10,20',
            'start_date'     => 'required|date|after_or_equal:today',
            'delivery_notes' => 'nullable|string|max:500',
        ]);

        $menu = Menu::findOrFail($validated['menu_id']);
        $unitPrice = (float) ($menu->discount_price > 0 ? $menu->discount_price : $menu->price);
        $duration = (int) $validated['duration_days'];
        $totalPrice = $unitPrice * $duration;

        $startDate = Carbon::parse($validated['start_date']);
        $endDate = $startDate->copy()->addDays($duration - 1);

        $subscription = DB::transaction(function () use ($request, $validated, $menu, $duration, $startDate, $endDate, $totalPrice) {
            $subscription = Subscription::create([
                'user_id'       => $request->user()->id,
                'package_name'  => $validated['package_name'],
                'duration_days' => $duration,
                'start_date'    => $startDate->toDateString(),
                'end_date'      => $endDate->toDateString(),
                'total_price'   => $totalPrice,
                'status'        => 'pending',
            ]);

            for ($i = 0; $i < $duration; $i++) {
                DeliverySchedule::create([
                    'subscription_id' => $subscription->id,
                    'menu_id'         => $menu->id,
                    'delivery_date'   => $startDate->copy()->addDays($i)->toDateString(),
                    'status'          => 'scheduled',
                    'delivery_notes'  => $validated['delivery_notes'] ?? null,
                ]);
            }

            return $subscription;
        });

        return redirect()->route('payments.index', ['subscription_id' => $subscription->id])
            ->with('success', 'Paket langganan bento berhasil dibuat! Silakan selesaikan pembayaran.');
    }

    public function destroy(Request $request, Subscription $subscription)
    {
        $user = $request->user();
        $canManage = in_array($user->role, ['admin', 'manager']);

        if ((string) $subscription->user_id !== (string) $user->id && !$canManage) {
            abort(403, 'Anda tidak memiliki akses untuk membatalkan langganan ini.');
        }

        if ($subscription->status !== 'pending') {
            return back()->with('error', 'Hanya langganan yang belum dibayar yang dapat dibatalkan di sini.');
        }

        DB::transaction(function () use ($subscription) {
            $subscription->update(['status' => 'cancelled']);
            $subscription->deliverySchedules()->update(['status' => 'cancelled']);
        });

        return back()->with('success', 'Pesanan langganan berhasil dibatalkan.');
    }
}
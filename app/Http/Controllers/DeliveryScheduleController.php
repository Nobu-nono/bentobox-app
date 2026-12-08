<?php

namespace App\Http\Controllers;

use App\Models\CutoffPenalty;
use App\Models\DeliverySchedule;
use App\Models\Menu;
use App\Rules\MongoExists;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DeliveryScheduleController extends Controller
{
    /**
     * Display daily delivery schedules for customer, admin, or courier.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $canManageKitchen = in_array($user->role, ['admin', 'manager']);
        $isCourier = $user->role === 'courier';

        $query = DeliverySchedule::with([
            'subscription.user',
            'menu',
            'cutoffPenalty',
        ])->orderBy('delivery_date')->orderBy('id');

        if ($canManageKitchen) {
            $query->whereHas('subscription', fn ($q) => $q->whereIn('status', ['active', 'completed']));
        } elseif ($isCourier) {
            $query->whereHas('subscription', fn ($q) => $q->whereIn('status', ['active', 'completed']))
                ->whereIn('status', ['ready', 'delivered', 'preparing', 'scheduled']);
        } else {
            $query->whereHas('subscription', fn ($q) => $q->where('user_id', $user->id));
        }

        if ($request->filled('subscription_id')) {
            $query->where('subscription_id', $request->query('subscription_id'));
        }

        $schedules = $query->get()->map(function (DeliverySchedule $schedule) {
            return [
                ...$schedule->toArray(),
                'delivery_date' => $schedule->delivery_date?->format('Y-m-d'),
                'cutoff_at' => $schedule->getCutoffDeadline()->toIso8601String(),
                'is_past_cutoff' => $schedule->isPastCutoff(),
                'estimated_penalty' => $schedule->calculateLateCancelPenalty(),
            ];
        });

        return Inertia::render('DeliverySchedules/Index', [
            'schedules' => $schedules,
            'menus' => Menu::available()->orderBy('name')->get(),
            'canManageKitchen' => $canManageKitchen,
            'isCourier' => $isCourier,
            'subscriptionFilter' => $request->query('subscription_id') ?: null,
        ]);
    }

    /**
     * Update schedule menu/notes (customer before cut-off) or status (admin/courier).
     */
    public function update(Request $request, DeliverySchedule $deliverySchedule)
    {
        $user = $request->user();
        $canManageKitchen = in_array($user->role, ['admin', 'manager']);
        $isCourier = $user->role === 'courier';

        // Status update by Admin Dapur or Courier
        if (($canManageKitchen || $isCourier) && $request->has('status')) {
            $allowedStatuses = $canManageKitchen
                ? ['scheduled', 'preparing', 'ready', 'delivered', 'cancelled']
                : ['delivered'];

            $validated = $request->validate([
                'status' => 'required|in:' . implode(',', $allowedStatuses),
            ]);

            if ($isCourier && in_array($deliverySchedule->status, ['cancelled', 'delivered'])) {
                return back()->with('error', 'Jadwal ini tidak dapat diperbarui oleh kurir.');
            }

            DB::transaction(function () use ($deliverySchedule, $validated) {
                $deliverySchedule->update(['status' => $validated['status']]);

                $subscription = $deliverySchedule->subscription()->with('deliverySchedules')->first();
                if ($subscription && $subscription->status === 'active') {
                    $allFinished = $subscription->deliverySchedules->every(
                        fn ($item) => in_array($item->status, ['delivered', 'cancelled']),
                    );
                    $hasDelivered = $subscription->deliverySchedules->contains(
                        fn ($item) => $item->status === 'delivered',
                    );

                    if ($allFinished && $hasDelivered) {
                        $subscription->update(['status' => 'completed']);
                    }
                }
            });

            return back()->with('success', 'Status pengiriman berhasil diperbarui.');
        }

        // Menu / notes update by Customer before cut-off
        if ((string) $deliverySchedule->subscription->user_id !== (string) $user->id && !$canManageKitchen) {
            abort(403, 'Anda tidak memiliki akses untuk mengubah jadwal ini.');
        }

        if ($deliverySchedule->status !== 'scheduled') {
            return back()->with('error', 'Jadwal yang sudah diproses dapur, terkirim, atau dibatalkan tidak dapat diubah.');
        }

        if ($deliverySchedule->isPastCutoff()) {
            return back()->with('error', 'Batas waktu perubahan menu (H-1 pukul 20.00) sudah terlewati.');
        }

        $validated = $request->validate([
            'menu_id' => ['required', new MongoExists(Menu::class, 'Menu yang dipilih tidak ditemukan.')],
            'delivery_notes' => 'nullable|string|max:500',
        ]);

        $deliverySchedule->update([
            'menu_id' => $validated['menu_id'],
            'delivery_notes' => $validated['delivery_notes'] ?? null,
        ]);

        return back()->with('success', 'Menu & catatan pengantaran berhasil diperbarui.');
    }

    /**
     * Cancel / skip a daily delivery schedule (records penalty if past H-1 20:00 cut-off).
     */
    public function cancel(Request $request, DeliverySchedule $deliverySchedule)
    {
        $user = $request->user();
        $canManageKitchen = in_array($user->role, ['admin', 'manager']);

        if ((string) $deliverySchedule->subscription->user_id !== (string) $user->id && !$canManageKitchen) {
            abort(403, 'Anda tidak memiliki akses untuk membatalkan jadwal ini.');
        }

        if (in_array($deliverySchedule->status, ['delivered', 'cancelled'])) {
            return back()->with('error', 'Jadwal yang sudah terkirim atau dibatalkan tidak dapat dibatalkan lagi.');
        }

        $validated = $request->validate([
            'reason' => 'nullable|string|max:255',
        ]);

        $isLateCancellation = $deliverySchedule->isPastCutoff()
            || in_array($deliverySchedule->status, ['preparing', 'ready']);

        $penaltyAmount = $deliverySchedule->calculateLateCancelPenalty();

        DB::transaction(function () use ($deliverySchedule, $validated, $isLateCancellation, $penaltyAmount) {
            $deliverySchedule->update(['status' => 'cancelled']);

            if ($isLateCancellation) {
                CutoffPenalty::firstOrCreate(
                    ['delivery_schedule_id' => $deliverySchedule->id],
                    [
                        'user_id' => $deliverySchedule->subscription->user_id,
                        'reason' => $validated['reason'] ?: 'Pembatalan mendadak melewati batas cut-off H-1 pukul 20.00',
                        'penalty_amount' => $penaltyAmount,
                        'is_settled' => false,
                    ]
                );
            }
        });

        if ($isLateCancellation) {
            $formattedPenalty = 'Rp ' . number_format($penaltyAmount, 0, ',', '.');
            return back()->with(
                'error',
                "Jadwal dibatalkan melewati cut-off H-1 pukul 20.00. Denda keterlambatan sebesar {$formattedPenalty} dicatat."
            );
        }

        return back()->with('success', 'Jadwal pengantaran berhasil dibatalkan sebelum cut-off (tanpa denda).');
    }
}

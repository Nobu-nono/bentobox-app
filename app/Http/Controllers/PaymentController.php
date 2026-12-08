<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Subscription;
use App\Rules\MongoExists;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;

class PaymentController extends Controller
{
    /**
     * Display a listing of payments and pending subscriptions ready for checkout.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $canManage = in_array($user->role, ['admin', 'manager']);

        $paymentsQuery = Payment::with([
            'subscription.user',
            'subscription.deliverySchedules.menu',
            'verifier',
        ])->latest();

        if (!$canManage) {
            $paymentsQuery->whereHas('subscription', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            });
        }

        $pendingSubscriptions = Subscription::with(['deliverySchedules.menu', 'payment'])
            ->where('user_id', $user->id)
            ->where('status', 'pending')
            ->whereDoesntHave('payment', function ($query) {
                $query->whereIn('status', ['verified', 'completed']);
            })
            ->latest()
            ->get();

        return Inertia::render('Payments/Index', [
            'payments' => $paymentsQuery->get(),
            'pendingSubscriptions' => $pendingSubscriptions,
            'canManage' => $canManage,
            'selectedSubscriptionId' => $request->query('subscription_id') ?: null,
        ]);
    }

    /**
     * Redirect create route to payments index checkout flow.
     */
    public function create(Request $request)
    {
        return redirect()->route('payments.index', $request->only('subscription_id'));
    }

    /**
     * Store a simulated instant checkout payment and activate the subscription.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'subscription_id' => ['required', new MongoExists(Subscription::class, 'Langganan yang dipilih tidak ditemukan.')],
            'payment_method' => 'required|string|in:QRIS,BRIVA,GoPay',
            'payment_code' => 'nullable|string|max:100',
        ]);

        $subscription = Subscription::with('payment')->findOrFail($validated['subscription_id']);
        $user = $request->user();

        if ((string) $subscription->user_id !== (string) $user->id && !in_array($user->role, ['admin', 'manager'])) {
            abort(403, 'Anda tidak memiliki akses untuk membayar langganan ini.');
        }

        if ($subscription->status !== 'pending') {
            return back()->with('error', 'Langganan ini tidak dalam status menunggu pembayaran.');
        }

        if ($subscription->payment && in_array($subscription->payment->status, ['verified', 'completed'])) {
            return back()->with('error', 'Langganan ini sudah lunas.');
        }

        $paymentCode = !empty($validated['payment_code'])
            ? $validated['payment_code']
            : $this->generatePaymentCode($validated['payment_method']);

        DB::transaction(function () use ($subscription, $validated, $paymentCode) {
            Payment::updateOrCreate(
                ['subscription_id' => $subscription->id],
                [
                    'amount' => $subscription->total_price,
                    'payment_method' => $validated['payment_method'],
                    'payment_code' => $paymentCode,
                    'status' => 'verified',
                    'paid_at' => now(),
                ]
            );

            $subscription->update([
                'status' => 'active',
            ]);
        });

        return redirect()->route('payments.index')
            ->with('success', 'Simulasi pembayaran berhasil! Langganan Anda kini aktif.');
    }

    /**
     * Confirm or reject a payment (admin/manager only).
     */
    public function confirm(Request $request, Payment $payment)
    {
        $user = $request->user();

        if (!in_array($user->role, ['admin', 'manager'])) {
            abort(403, 'Anda tidak memiliki akses untuk memverifikasi pembayaran.');
        }

        $validated = $request->validate([
            'status' => 'required|in:verified,rejected',
        ]);

        DB::transaction(function () use ($payment, $validated, $user) {
            $payment->update([
                'status' => $validated['status'],
                'verified_by' => $user->id,
                'paid_at' => $validated['status'] === 'verified'
                    ? ($payment->paid_at ?? now())
                    : $payment->paid_at,
            ]);

            if ($validated['status'] === 'verified') {
                $payment->subscription()->update(['status' => 'active']);
            } else {
                $payment->subscription()
                    ->where('status', 'active')
                    ->update(['status' => 'pending']);
            }
        });

        $message = $validated['status'] === 'verified'
            ? 'Pembayaran berhasil diverifikasi dan langganan diaktifkan.'
            : 'Pembayaran ditolak.';

        return back()->with('success', $message);
    }

    private function generatePaymentCode(string $method): string
    {
        return match ($method) {
            'BRIVA' => '88081' . str_pad((string) random_int(0, 9999999999), 10, '0', STR_PAD_LEFT),
            'GoPay' => 'GOPAY-' . str_pad((string) random_int(0, 999999999999), 12, '0', STR_PAD_LEFT),
            default => 'QRIS-BB-' . strtoupper(Str::random(10)),
        };
    }
}

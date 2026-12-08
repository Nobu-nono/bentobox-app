<?php

namespace App\Http\Controllers;

use App\Models\CutoffPenalty;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CutoffPenaltyController extends Controller
{
    /**
     * Display a listing of cut-off cancellation penalties.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $canManage = in_array($user->role, ['admin', 'manager']);

        $query = CutoffPenalty::with([
            'user',
            'deliverySchedule.menu',
            'deliverySchedule.subscription',
        ])->latest();

        if (!$canManage) {
            $query->where('user_id', $user->id);
        }

        return Inertia::render('CutoffPenalties/Index', [
            'penalties' => $query->get(),
            'canManage' => $canManage,
        ]);
    }

    /**
     * Settle a cut-off penalty (simulated customer payment or admin confirmation).
     */
    public function update(Request $request, CutoffPenalty $cutoffPenalty)
    {
        $user = $request->user();
        $canManage = in_array($user->role, ['admin', 'manager']);

        if ((string) $cutoffPenalty->user_id !== (string) $user->id && !$canManage) {
            abort(403, 'Anda tidak memiliki akses untuk memproses denda ini.');
        }

        if ($cutoffPenalty->is_settled) {
            return back()->with('error', 'Denda ini sudah berstatus lunas.');
        }

        $cutoffPenalty->update(['is_settled' => true]);

        return back()->with('success', 'Denda keterlambatan cut-off berhasil dilunasi.');
    }
}

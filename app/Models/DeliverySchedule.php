<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

class DeliverySchedule extends Model
{
    use HasFactory;

    protected $connection = 'mongodb';
    protected $table = 'delivery_schedules';
    protected $guarded = ['id', '_id'];

    protected function casts(): array
    {
        return [
            'delivery_date' => 'date:Y-m-d',
        ];
    }

    public function subscription()
    {
        return $this->belongsTo(Subscription::class);
    }

    public function menu()
    {
        return $this->belongsTo(Menu::class);
    }

    public function cutoffPenalty()
    {
        return $this->hasOne(CutoffPenalty::class);
    }

    /**
     * Cut-off deadline is H-1 at 20:00:00 before the scheduled delivery date.
     */
    public function getCutoffDeadline(): Carbon
    {
        return Carbon::parse($this->delivery_date)->subDay()->setTime(20, 0, 0);
    }

    public function isPastCutoff(): bool
    {
        return now()->greaterThan($this->getCutoffDeadline());
    }

    /**
     * Late cancellation fee: 50% of the scheduled menu price.
     */
    public function calculateLateCancelPenalty(): float
    {
        $menu = $this->menu;
        if (!$menu) {
            return 15000.0;
        }

        $unitPrice = (float) ($menu->discount_price > 0 ? $menu->discount_price : $menu->price);

        return round($unitPrice * 0.5, 2);
    }
}

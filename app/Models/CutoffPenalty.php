<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

class CutoffPenalty extends Model
{
    use HasFactory;

    protected $connection = 'mongodb';
    protected $table = 'cutoff_penalties';
    protected $guarded = ['id', '_id'];

    protected function casts(): array
    {
        return [
            'penalty_amount' => 'float',
            'is_settled' => 'boolean',
        ];
    }

    public function deliverySchedule()
    {
        return $this->belongsTo(DeliverySchedule::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

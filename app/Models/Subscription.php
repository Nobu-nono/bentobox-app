<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

class Subscription extends Model
{
    use HasFactory;

    protected $connection = 'mongodb';
    protected $table = 'subscriptions';
    protected $guarded = ['id', '_id'];

    protected function casts(): array
    {
        return [
            'duration_days' => 'integer',
            'total_price' => 'integer',
            'start_date' => 'date',
            'end_date' => 'date',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function deliverySchedules()
    {
        return $this->hasMany(DeliverySchedule::class);
    }

    public function payment()
    {
        return $this->hasOne(Payment::class);
    }
}
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Subscription extends Model
{
    use HasFactory;
    protected $guarded = ['id'];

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

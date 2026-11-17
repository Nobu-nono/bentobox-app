<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CutoffPenalty extends Model
{
    use HasFactory;
    protected $guarded = ['id'];
    public function deliverySchedule()
    {
        return $this->belongsTo(DeliverySchedule::class);
    }
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

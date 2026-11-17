<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DeliverySchedule extends Model
{
    use HasFactory;
    protected $guarded = ['id'];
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
}

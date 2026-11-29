<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Menu extends Model
{
    use HasFactory;
    protected $guarded = ['id'];
    public function deliverySchedules()
    {
        return $this->hasMany(DeliverySchedule::class);
    }

    public function scopeAvailable($query)
    {
        return $query->where('is_available', true);
    }
}

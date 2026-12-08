<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

class Menu extends Model
{
    use HasFactory;

    protected $connection = 'mongodb';
    protected $table = 'menus';
    protected $guarded = ['id', '_id'];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'discount_price' => 'integer',
            'calories' => 'integer',
            'is_available' => 'boolean',
        ];
    }

    public function deliverySchedules()
    {
        return $this->hasMany(DeliverySchedule::class);
    }

    public function scopeAvailable($query)
    {
        return $query->where('is_available', true);
    }
}
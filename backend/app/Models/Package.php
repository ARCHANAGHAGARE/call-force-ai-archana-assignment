<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Package extends Model
{
    protected $fillable = [
        'name',
        'description',
        'price',
        'included_minutes',
        'extra_minute_price',
        'status',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'extra_minute_price' => 'decimal:4',
        'included_minutes' => 'integer',
    ];
}

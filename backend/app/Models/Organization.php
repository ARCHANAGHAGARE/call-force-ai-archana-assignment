<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Organization extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'status',
        'sms_enabled',
        'call_transfer_enabled',
        'caller_memory_enabled',
    ];

    protected $casts = [
        'sms_enabled' => 'boolean',
        'call_transfer_enabled' => 'boolean',
        'caller_memory_enabled' => 'boolean',
    ];
}
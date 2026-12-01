<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Agent extends Model
{
    protected $fillable = [
        'organization_id',
        'name',
        'phone',
        'voice',
        'languages',
        'call_type',
        'call_transfer_enabled',
        'connection_type',
        'status',
    ];

    protected $casts = [
        'languages' => 'array',
        'call_transfer_enabled' => 'boolean',
    ];

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }
}
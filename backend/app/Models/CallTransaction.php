
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CallTransaction extends Model
{
    protected $fillable = [
        'organization_id',
        'agent_id',
        'call_id',
        'call_cost',
        'call_revenue',
        'profit',
        'duration',
        'status',
        'call_date',
    ];

    protected function casts(): array
    {
        return [
            'call_cost' => 'decimal:2',
            'call_revenue' => 'decimal:2',
            'profit' => 'decimal:2',
            'duration' => 'integer',
            'call_date' => 'datetime',
        ];
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    public function agent()
    {
        return $this->belongsTo(Agent::class);
    }
}

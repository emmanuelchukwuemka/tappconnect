<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PromoCode extends Model
{
    protected $fillable = [
        'code', 'discount_percent', 'max_uses', 'used_count', 'expires_at', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'code';
    }

    /**
     * Null means valid; otherwise the exact reason to show the customer.
     */
    public function validationError(): ?string
    {
        if (! $this->is_active) {
            return 'This promo code is no longer active.';
        }
        if ($this->expires_at && $this->expires_at->isPast()) {
            return 'This promo code has expired.';
        }
        if ($this->max_uses !== null && $this->used_count >= $this->max_uses) {
            return 'This promo code has reached its usage limit.';
        }

        return null;
    }
}

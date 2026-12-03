<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StoreOrder extends Model
{
    protected $fillable = [
        'reference', 'store_product_id', 'profile_id', 'buyer_name', 'buyer_email',
        'buyer_phone', 'quantity', 'amount', 'platform_fee', 'status',
    ];

    public function getRouteKeyName(): string
    {
        return 'reference';
    }

    public function storeProduct(): BelongsTo
    {
        return $this->belongsTo(StoreProduct::class);
    }

    public function profile(): BelongsTo
    {
        return $this->belongsTo(Profile::class);
    }
}

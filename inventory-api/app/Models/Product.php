<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'name',
        'description',
        'status'
    ];

    protected $appends = ['stock_status'];

    /**
     * Product → belongsTo(User)
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Product → hasMany(ProductVariant)
     */
    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }

    /**
     * Computed Stock Status
     * Returns 'In Stock' if any variant has quantity > 0
     */
    public function getStockStatusAttribute()
    {
        $totalQty = $this->variants->sum('quantity');
        return $totalQty > 0 ? 'In Stock' : 'Out of Stock';
    }
}

<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Product;

class ProductPolicy
{
  // app/Policies/ProductPolicy.php

public function viewAny(User $user): bool
{
    return true; // Any authenticated user can view their own products
}

public function view(User $user, Product $product): bool
{
    return $user->id === $product->user_id;
}

public function create(User $user): bool
{
    return true; // Any authenticated user can create products
}

public function update(User $user, Product $product): bool
{
    return $user->id === $product->user_id;
}

public function delete(User $user, Product $product): bool
{
    return $user->id === $product->user_id;
}
}

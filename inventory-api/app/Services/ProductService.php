<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Exception;

class ProductService
{
    public function getUserProducts(int $userId, int $perPage, int $page)
    {
        try {
            return Product::with('variants')
                ->where('user_id', $userId)
                ->orderByDesc('created_at')
                ->paginate($perPage, ['*'], 'page', $page);
        } catch (Exception $e) {
            throw new Exception("Failed to fetch products: " . $e->getMessage());
        }
    }

    public function createProduct(int $userId, array $data)
    {
        try {
            return DB::transaction(function () use ($userId, $data) {
                $product = Product::create([
                    'user_id' => $userId,
                    'name' => $data['name'],
                    'description' => $data['description'] ?? null,
                    'status' => $data['status']
                ]);

                foreach ($data['variants'] as $variant) {
                    ProductVariant::create([
                        'product_id' => $product->id,
                        'name' => $variant['name'],
                        'price' => $variant['price'],
                        'quantity' => $variant['quantity'],
                    ]);
                }

                return $product->load('variants');
            });
        } catch (Exception $e) {
            throw new Exception("Failed to create product: " . $e->getMessage());
        }
    }

    public function updateProduct(int $userId, int $productId, array $data)
    {
        try {
            return DB::transaction(function () use ($userId, $productId, $data) {
                $product = Product::where('user_id', $userId)->findOrFail($productId);

                $product->update([
                    'name' => $data['name'],
                    'description' => $data['description'] ?? null,
                    'status' => $data['status']
                ]);

                if (!empty($data['variants'])) {
                    foreach ($data['variants'] as $variantData) {
                        if (isset($variantData['id'])) {
                            $variant = ProductVariant::where('product_id', $product->id)
                                ->where('id', $variantData['id'])
                                ->first();

                            if ($variant) {
                                $variant->update($variantData);
                            }
                        } else {
                            ProductVariant::create([
                                'product_id' => $product->id,
                                'name' => $variantData['name'],
                                'price' => $variantData['price'],
                                'quantity' => $variantData['quantity']
                            ]);
                        }
                    }
                }

                return $product->load('variants');
            });
        } catch (Exception $e) {
            throw new Exception("Failed to update product: " . $e->getMessage());
        }
    }

    public function deleteProduct(int $userId, int $productId)
    {
        try {
            $product = Product::where('user_id', $userId)->findOrFail($productId);
            $product->delete();
            return true;
        } catch (Exception $e) {
            throw new Exception("Failed to delete product: " . $e->getMessage());
        }
    }

    public function restoreProduct(int $userId, int $productId)
    {
        try {
            $product = Product::onlyTrashed()
                ->where('user_id', $userId)
                ->findOrFail($productId);

            $product->restore();
            return $product->load('variants');
        } catch (Exception $e) {
            throw new Exception("Failed to restore product: " . $e->getMessage());
        }
    }

    public function exportUserProductsToCsv(int $userId)
    {
        try {
            $products = Product::with('variants')
                ->where('user_id', $userId)
                ->get();

            $filename = 'products_' . now()->format('Ymd_His') . '.csv';
            $path = storage_path('app/public/' . $filename);
            $handle = fopen($path, 'w+');

            fputcsv($handle, ['Product Name', 'Variant', 'Price', 'Quantity', 'Stock Status', 'Status']);

            foreach ($products as $product) {
                foreach ($product->variants as $variant) {
                    $stockStatus = $variant->quantity > 0 ? 'In Stock' : 'Out of Stock';
                    fputcsv($handle, [
                        $product->name,
                        $variant->name,
                        $variant->price,
                        $variant->quantity,
                        $stockStatus,
                        ucfirst($product->status)
                    ]);
                }
            }

            fclose($handle);

            return ['path' => $path, 'filename' => $filename];
        } catch (Exception $e) {
            throw new Exception("Failed to export CSV: " . $e->getMessage());
        }
    }
}

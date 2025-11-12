<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\ProductService;
use App\Traits\ApiResponseTrait;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;
use Exception;

class ProductController extends Controller
{
    use ApiResponseTrait;

    protected ProductService $productService;

    public function __construct(ProductService $productService)
    {
        $this->middleware('auth:sanctum');
        $this->authorizeResource(Product::class, 'product');
        $this->productService = $productService;
    }

    public function index(Request $request)
    {
        try {
            $perPage = (int) $request->query('per_page', 10);
            $page = (int) $request->query('page', 1);

            $products = $this->productService->getUserProducts(Auth::id(), $perPage, $page);

            return $this->successWithPagination(
                ProductResource::collection($products),
                $products
            );
        } catch (Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(StoreProductRequest $request)
    {
        try {
            $product = $this->productService->createProduct(Auth::id(), $request->validated());

            return $this->createdResponse(
                new ProductResource($product),
                'Product created successfully.'
            );
        } catch (Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function show(Product $product)
    {
        try {
            return $this->successResponse(
                new ProductResource($product->load('variants'))
            );
        } catch (Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function update(StoreProductRequest $request, Product $product)
    {
        try {
            $this->authorize('update', $product);

            $updated = $this->productService->updateProduct(
                Auth::id(),
                $product->id,
                $request->validated()
            );

            return $this->successResponse(
                new ProductResource($updated),
                'Product updated successfully.'
            );
        } catch (Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function destroy(Product $product)
    {
        try {
            $this->authorize('delete', $product);
            $this->productService->deleteProduct(Auth::id(), $product->id);

            return $this->deletedResponse('Product deleted successfully.');
        } catch (Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function restore($id)
    {
        try {
            $restored = $this->productService->restoreProduct(Auth::id(), $id);

            return $this->successResponse(
                new ProductResource($restored),
                'Product restored successfully.'
            );
        } catch (Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function exportCsv()
    {
        try {
            $csv = $this->productService->exportUserProductsToCsv(Auth::id());

            return response()->download($csv['path'], $csv['filename'])
                ->deleteFileAfterSend(true);
        } catch (Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}

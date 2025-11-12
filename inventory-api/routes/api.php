<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\ProductController;

Route::prefix('v1')->group(function () {

    /**
     * ============================
     *  Public Authentication Routes
     * ============================
     */
    Route::controller(AuthController::class)->group(function () {
        Route::post('register', 'register');
        Route::post('login', 'login');
    });

    /**
     * ============================
     *  Protected Routes (Sanctum)
     * ============================
     */
    Route::middleware('auth:sanctum')->group(function () {

        // Products CRUD (RESTful)
        Route::apiResource('products', ProductController::class);

        // Product restore (soft delete)
        Route::post('products/{id}/restore', [ProductController::class, 'restore'])
            ->whereNumber('id')
            ->name('products.restore');

        // Product export
        Route::get('products/export/csv', [ProductController::class, 'exportCsv'])
            ->name('products.export.csv');

        // Logout
        Route::post('logout', [AuthController::class, 'logout'])->name('logout');
    });
});

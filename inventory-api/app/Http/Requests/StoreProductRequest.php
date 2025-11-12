<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        // main authorization performed in controller via policies
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|in:active,inactive',
            'variants' => 'required|array|min:1',
            'variants.*.id' => 'sometimes|nullable|integer|exists:product_variants,id',
            'variants.*.name' => 'required|string|max:255',
            'variants.*.sku' => 'nullable|string|max:191',
            'variants.*.price' => 'required|numeric|min:0',
            'variants.*.quantity' => 'required|integer|min:0',
        ];
    }

    public function prepareForValidation(): void
    {
        // sanitize inputs if needed
        $this->merge([
            'status' => $this->input('status', 'active'),
        ]);
    }
}

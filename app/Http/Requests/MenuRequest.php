<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class MenuRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return in_array($this->user()?->role, ['admin', 'manager']);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $discountRules = ['nullable', 'numeric', 'min:0'];
        
        if (is_numeric($this->price) && (float) $this->price > 0) {
            $discountRules[] = 'lt:price';
        }
        return [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'discount_price' => $discountRules,
            'image' => ($this->isMethod('post') ? 'required' : 'nullable') . '|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'badge_text' => 'nullable|string|max:50',
            'is_available' => 'boolean',
        ];
    }

    protected function prepareForValidation(): void
    {
        $updates = [];

        if ($this->discount_price !== null && (float) $this->discount_price <= 0) {
            $updates['discount_price'] = null;
        }

        if ($this->has('is_available')) {
            $parsed = filter_var($this->input('is_available'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($parsed !== null) {
                $updates['is_available'] = $parsed;
            }
        }

        if ($updates !== []) {
            $this->merge($updates);
        }
    }
}

<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use MongoDB\Laravel\Eloquent\Model;

class MongoExists implements ValidationRule
{
    /**
     * @param class-string<Model> $modelClass
     */
    public function __construct(
        private readonly string $modelClass,
        private readonly string $message = 'Data yang dipilih tidak ditemukan.',
    ) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (empty($value) || !$this->modelClass::where('id', $value)->exists()) {
            $fail($this->message);
        }
    }
}

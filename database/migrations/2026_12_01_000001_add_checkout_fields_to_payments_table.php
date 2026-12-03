<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->string('payment_method', 50)->nullable()->after('amount');
            $table->string('payment_code', 100)->nullable()->after('payment_method');
            $table->string('status', 30)->default('pending')->change();
            $table->timestamp('paid_at')->nullable()->after('qr_image');
            $table->foreignId('verified_by')
                ->nullable()
                ->after('paid_at')
                ->constrained('users')
                ->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign(['verified_by']);
            $table->dropColumn(['payment_method', 'payment_code', 'paid_at', 'verified_by']);
            $table->enum('status', ['pending', 'completed', 'failed'])->default('pending')->change();
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->string('paystack_subaccount_code')->nullable()->after('plan_expires_at');
            $table->string('paystack_bank_code')->nullable()->after('paystack_subaccount_code');
            $table->string('paystack_bank_name')->nullable()->after('paystack_bank_code');
            $table->string('paystack_account_number')->nullable()->after('paystack_bank_name');
            $table->string('paystack_account_name')->nullable()->after('paystack_account_number');
        });
    }

    public function down(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->dropColumn([
                'paystack_subaccount_code',
                'paystack_bank_code',
                'paystack_bank_name',
                'paystack_account_number',
                'paystack_account_name',
            ]);
        });
    }
};

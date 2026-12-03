<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use App\Services\PaystackClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PayoutAccountController extends Controller
{
    public function __construct(private readonly PaystackClient $paystack) {}

    public function banks(): JsonResponse
    {
        if (! $this->paystack->isConfigured()) {
            return response()->json(['error' => 'Payment processing is not available right now.'], 503);
        }

        try {
            $banks = $this->paystack->listBanks();
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['error' => 'Could not load bank list. Please try again.'], 500);
        }

        return response()->json(['banks' => $banks]);
    }

    public function resolve(Request $request): JsonResponse
    {
        $profile = Profile::active($request->user());
        if (! $profile->isProActive()) {
            return response()->json(['error' => 'Connecting a payout account is a Pro feature.'], 403);
        }

        $accountNumber = trim((string) $request->input('accountNumber'));
        $bankCode = trim((string) $request->input('bankCode'));
        if ($accountNumber === '' || $bankCode === '') {
            return response()->json(['error' => 'Account number and bank are required.'], 400);
        }

        try {
            $result = $this->paystack->resolveAccountNumber($accountNumber, $bankCode);
        } catch (\Throwable $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }

        return response()->json(['accountName' => $result['account_name']]);
    }

    public function connect(Request $request): JsonResponse
    {
        $profile = Profile::active($request->user());
        if (! $profile->isProActive()) {
            return response()->json(['error' => 'Connecting a payout account is a Pro feature.'], 403);
        }

        $accountNumber = trim((string) $request->input('accountNumber'));
        $bankCode = trim((string) $request->input('bankCode'));
        $bankName = trim((string) $request->input('bankName'));
        $accountName = trim((string) $request->input('accountName'));

        if ($accountNumber === '' || $bankCode === '' || $accountName === '') {
            return response()->json(['error' => 'Please resolve your account details first.'], 400);
        }

        try {
            $result = $this->paystack->createSubaccount(
                $accountName,
                $bankCode,
                $accountNumber,
                (float) config('plans.platform_commission_percent'),
            );
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['error' => $e->getMessage()], 400);
        }

        $profile->update([
            'paystack_subaccount_code' => $result['subaccount_code'],
            'paystack_bank_code' => $bankCode,
            'paystack_bank_name' => $bankName,
            'paystack_account_number' => $accountNumber,
            'paystack_account_name' => $accountName,
        ]);

        return response()->json(['connected' => true, 'accountName' => $accountName, 'bankName' => $bankName]);
    }

    public function disconnect(Request $request): JsonResponse
    {
        $profile = Profile::active($request->user());

        $profile->update([
            'paystack_subaccount_code' => null,
            'paystack_bank_code' => null,
            'paystack_bank_name' => null,
            'paystack_account_number' => null,
            'paystack_account_name' => null,
        ]);

        return response()->json(['connected' => false]);
    }
}

<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class PaystackClient
{
    private const BASE = 'https://api.paystack.co';

    public function isConfigured(): bool
    {
        $key = config('services.paystack.secret_key');

        return ! empty($key) && ! str_contains($key, 'replace_me');
    }

    /**
     * @return array{authorization_url: string, access_code: string, reference: string}
     */
    public function initializeTransaction(string $email, float $amountNaira, string $reference, string $callbackUrl, ?string $subaccountCode = null): array
    {
        $payload = [
            'email' => $email,
            'amount' => (int) round($amountNaira * 100),
            'reference' => $reference,
            'callback_url' => $callbackUrl,
        ];

        if ($subaccountCode) {
            $payload['subaccount'] = $subaccountCode;
        }

        $res = Http::withToken(config('services.paystack.secret_key'))
            ->post(self::BASE.'/transaction/initialize', $payload);

        $data = $res->json();
        if (! $res->successful() || empty($data['status'])) {
            throw new RuntimeException($data['message'] ?? 'Failed to initialize Paystack transaction');
        }

        return $data['data'];
    }

    /**
     * @return array<int, array{name: string, code: string}>
     */
    public function listBanks(): array
    {
        $res = Http::withToken(config('services.paystack.secret_key'))
            ->get(self::BASE.'/bank', ['country' => 'nigeria', 'currency' => 'NGN']);

        $data = $res->json();
        if (! $res->successful() || empty($data['status'])) {
            throw new RuntimeException($data['message'] ?? 'Failed to fetch bank list');
        }

        return collect($data['data'])
            ->map(fn ($bank) => ['name' => $bank['name'], 'code' => $bank['code']])
            ->values()
            ->all();
    }

    /**
     * @return array{account_number: string, account_name: string}
     */
    public function resolveAccountNumber(string $accountNumber, string $bankCode): array
    {
        $res = Http::withToken(config('services.paystack.secret_key'))
            ->get(self::BASE.'/bank/resolve', ['account_number' => $accountNumber, 'bank_code' => $bankCode]);

        $data = $res->json();
        if (! $res->successful() || empty($data['status'])) {
            throw new RuntimeException($data['message'] ?? 'Could not verify that account number.');
        }

        return $data['data'];
    }

    /**
     * @return array{subaccount_code: string}
     */
    public function createSubaccount(string $businessName, string $bankCode, string $accountNumber, float $percentageCharge): array
    {
        $res = Http::withToken(config('services.paystack.secret_key'))
            ->post(self::BASE.'/subaccount', [
                'business_name' => $businessName,
                'settlement_bank' => $bankCode,
                'account_number' => $accountNumber,
                'percentage_charge' => $percentageCharge,
            ]);

        $data = $res->json();
        if (! $res->successful() || empty($data['status'])) {
            throw new RuntimeException($data['message'] ?? 'Failed to create Paystack subaccount');
        }

        return $data['data'];
    }

    /**
     * @return array{status: string, reference: string, amount: int, gateway_response: string}
     */
    public function verifyTransaction(string $reference): array
    {
        $res = Http::withToken(config('services.paystack.secret_key'))
            ->get(self::BASE.'/transaction/verify/'.rawurlencode($reference));

        $data = $res->json();
        if (! $res->successful() || empty($data['status'])) {
            throw new RuntimeException($data['message'] ?? 'Failed to verify Paystack transaction');
        }

        return $data['data'];
    }
}

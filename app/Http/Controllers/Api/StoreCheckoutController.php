<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use App\Models\StoreOrder;
use App\Models\StoreProduct;
use App\Services\PaystackClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class StoreCheckoutController extends Controller
{
    public function __construct(private readonly PaystackClient $paystack) {}

    public function store(Request $request): JsonResponse
    {
        $productId = $request->input('productId');
        $quantity = max(1, min(100, (int) $request->input('quantity', 1)));
        $buyerName = trim((string) $request->input('buyerName'));
        $buyerEmail = trim((string) $request->input('buyerEmail'));
        $buyerPhone = trim((string) $request->input('buyerPhone'));

        if (! $productId || $buyerName === '' || ! filter_var($buyerEmail, FILTER_VALIDATE_EMAIL)) {
            return response()->json(['error' => 'Missing required fields.'], 400);
        }

        $product = StoreProduct::find($productId);
        if (! $product || $product->availability === 'hidden' || $product->availability === 'out_of_stock') {
            return response()->json(['error' => 'This product is not available.'], 404);
        }

        $profile = Profile::find($product->profile_id);
        if (! $profile || ! $profile->isProActive() || ! $profile->paystack_subaccount_code) {
            return response()->json(['error' => 'Direct checkout is not available for this seller.'], 400);
        }

        if (! $this->paystack->isConfigured()) {
            return response()->json(['error' => 'Payment processing is not available right now. Please try again later.'], 503);
        }

        $unitPrice = (float) ($product->discount_price ?? $product->price);
        $amount = $unitPrice * $quantity;
        $commissionPercent = (float) config('plans.platform_commission_percent');
        $platformFee = round($amount * $commissionPercent / 100, 2);

        $reference = 'SO-'.Str::upper(Str::random(12));

        $order = StoreOrder::create([
            'reference' => $reference,
            'store_product_id' => $product->id,
            'profile_id' => $profile->id,
            'buyer_name' => $buyerName,
            'buyer_email' => $buyerEmail,
            'buyer_phone' => $buyerPhone ?: null,
            'quantity' => $quantity,
            'amount' => $amount,
            'platform_fee' => $platformFee,
        ]);

        try {
            $tx = $this->paystack->initializeTransaction(
                $buyerEmail,
                $amount,
                $reference,
                config('app.url').'/api/store-checkout/verify',
                $profile->paystack_subaccount_code,
            );
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['error' => 'Could not start payment. Please try again.'], 500);
        }

        return response()->json(['order' => $order, 'authorizationUrl' => $tx['authorization_url']], 201);
    }

    public function verify(Request $request): RedirectResponse
    {
        $reference = $request->query('reference') ?: $request->query('trxref');
        $order = $reference ? StoreOrder::where('reference', $reference)->first() : null;

        if (! $order) {
            return redirect('/');
        }

        $profile = $order->profile;
        $redirectUrl = $profile ? "/{$profile->username}" : '/';

        try {
            $result = $this->paystack->verifyTransaction($reference);
            $order->update(['status' => $result['status'] === 'success' ? 'paid' : 'failed']);
        } catch (\Throwable $e) {
            report($e);
            $order->update(['status' => 'failed']);
        }

        return redirect($redirectUrl.'?order='.$order->reference.'&paid='.($order->status === 'paid' ? '1' : '0'));
    }

    public function show(string $reference): JsonResponse
    {
        $order = StoreOrder::where('reference', $reference)->with('storeProduct')->first();
        if (! $order) {
            return response()->json(['error' => 'Order not found'], 404);
        }

        return response()->json(['order' => $order]);
    }
}

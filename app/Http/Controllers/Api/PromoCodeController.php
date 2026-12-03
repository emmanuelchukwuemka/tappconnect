<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PromoCode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PromoCodeController extends Controller
{
    public function validateCode(Request $request): JsonResponse
    {
        $code = strtoupper(trim((string) $request->query('code')));
        if ($code === '') {
            return response()->json(['error' => 'Enter a promo code.'], 400);
        }

        $promoCode = PromoCode::where('code', $code)->first();
        if (! $promoCode) {
            return response()->json(['error' => 'That promo code was not found.'], 404);
        }

        if ($error = $promoCode->validationError()) {
            return response()->json(['error' => $error], 400);
        }

        return response()->json(['code' => $promoCode->code, 'discountPercent' => $promoCode->discount_percent]);
    }
}

<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\PromoCode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PromoCodeController extends Controller
{
    public function index(): JsonResponse
    {
        $codes = PromoCode::orderByDesc('id')->get();

        return response()->json(['codes' => $codes]);
    }

    public function store(Request $request): JsonResponse
    {
        $code = Str::upper(trim((string) $request->input('code')) ?: Str::random(8));
        $discountPercent = (int) $request->input('discountPercent');
        $maxUses = $request->input('maxUses');
        $expiresAt = $request->input('expiresAt');

        if ($discountPercent < 1 || $discountPercent > 100) {
            return response()->json(['error' => 'Discount must be between 1 and 100 percent.'], 400);
        }

        if (PromoCode::where('code', $code)->exists()) {
            return response()->json(['error' => 'That code already exists.'], 409);
        }

        $promoCode = PromoCode::create([
            'code' => $code,
            'discount_percent' => $discountPercent,
            'max_uses' => $maxUses !== null && $maxUses !== '' ? (int) $maxUses : null,
            'expires_at' => $expiresAt ?: null,
        ]);

        return response()->json(['code' => $promoCode], 201);
    }

    public function update(Request $request, PromoCode $promoCode): JsonResponse
    {
        $data = [];
        if ($request->has('isActive')) {
            $data['is_active'] = (bool) $request->input('isActive');
        }
        if ($request->has('discountPercent')) {
            $discountPercent = (int) $request->input('discountPercent');
            if ($discountPercent < 1 || $discountPercent > 100) {
                return response()->json(['error' => 'Discount must be between 1 and 100 percent.'], 400);
            }
            $data['discount_percent'] = $discountPercent;
        }
        if ($request->has('maxUses')) {
            $maxUses = $request->input('maxUses');
            $data['max_uses'] = $maxUses !== null && $maxUses !== '' ? (int) $maxUses : null;
        }
        if ($request->has('expiresAt')) {
            $data['expires_at'] = $request->input('expiresAt') ?: null;
        }

        $promoCode->update($data);

        return response()->json(['code' => $promoCode->fresh()]);
    }

    public function destroy(PromoCode $promoCode): JsonResponse
    {
        $promoCode->delete();

        return response()->json(['success' => true]);
    }
}

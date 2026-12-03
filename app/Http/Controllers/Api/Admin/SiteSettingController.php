<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SiteSettingController extends Controller
{
    private const ALLOWED_FIELDS = [
        'whatsappNumber' => 'whatsapp_number',
        'instagramUrl' => 'instagram_url',
        'twitterUrl' => 'twitter_url',
        'facebookUrl' => 'facebook_url',
        'linkedinUrl' => 'linkedin_url',
        'tiktokUrl' => 'tiktok_url',
        'youtubeUrl' => 'youtube_url',
        'heroHeadline' => 'hero_headline',
        'heroSubtext' => 'hero_subtext',
        'heroImage' => 'hero_image',
        'step1Image' => 'step_1_image',
        'step2Image' => 'step_2_image',
        'step3Image' => 'step_3_image',
        'step4Image' => 'step_4_image',
    ];

    public function show(): JsonResponse
    {
        return response()->json(['settings' => SiteSetting::current()]);
    }

    public function update(Request $request): JsonResponse
    {
        $settings = SiteSetting::current();
        $data = $request->all();

        $updateData = [];
        foreach (self::ALLOWED_FIELDS as $jsKey => $column) {
            if (array_key_exists($jsKey, $data)) {
                $updateData[$column] = $data[$jsKey] ?: null;
            }
        }

        $settings->update($updateData);
        SiteSetting::forgetCache();

        return response()->json(['settings' => $settings->fresh()]);
    }
}

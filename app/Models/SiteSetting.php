<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class SiteSetting extends Model
{
    private const CACHE_KEY = 'site_settings';

    protected $fillable = [
        'whatsapp_number',
        'instagram_url',
        'twitter_url',
        'facebook_url',
        'linkedin_url',
        'tiktok_url',
        'youtube_url',
        'hero_headline',
        'hero_subtext',
        'hero_image',
        'step_1_image',
        'step_2_image',
        'step_3_image',
        'step_4_image',
    ];

    public static function current(): self
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            // firstOrCreate()'s returned instance only carries attributes set
            // in PHP memory (id + timestamps) — the other nullable columns
            // are silently absent from toArray()/toJson() rather than null,
            // since Eloquent never re-reads the row after insert. Re-querying
            // guarantees every column is actually present.
            $settings = self::first();
            if (! $settings) {
                self::create([]);
                $settings = self::first();
            }

            return $settings;
        });
    }

    public static function forgetCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}

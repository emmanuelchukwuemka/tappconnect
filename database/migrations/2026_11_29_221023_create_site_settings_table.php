<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Singleton table — a single row holds every editable marketing-site
        // value (WhatsApp number, socials, hero copy/image, step images) so
        // admins can change them without a code deploy.
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('whatsapp_number')->nullable();
            $table->string('instagram_url')->nullable();
            $table->string('twitter_url')->nullable();
            $table->string('facebook_url')->nullable();
            $table->string('linkedin_url')->nullable();
            $table->string('tiktok_url')->nullable();
            $table->string('youtube_url')->nullable();
            $table->string('hero_headline')->nullable();
            $table->text('hero_subtext')->nullable();
            $table->string('hero_image')->nullable();
            $table->string('step_1_image')->nullable();
            $table->string('step_2_image')->nullable();
            $table->string('step_3_image')->nullable();
            $table->string('step_4_image')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};

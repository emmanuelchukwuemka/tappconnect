import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Check, Save } from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';
import { ImageUploader } from '@/components/image-uploader';
import { apiFetch } from '@/lib/api';

type Settings = {
    whatsapp_number: string | null;
    instagram_url: string | null;
    twitter_url: string | null;
    facebook_url: string | null;
    linkedin_url: string | null;
    tiktok_url: string | null;
    youtube_url: string | null;
    hero_headline: string | null;
    hero_subtext: string | null;
    hero_image: string | null;
    step_1_image: string | null;
    step_2_image: string | null;
    step_3_image: string | null;
    step_4_image: string | null;
};

const FIELD_TO_KEY: Record<keyof Settings, string> = {
    whatsapp_number: 'whatsappNumber',
    instagram_url: 'instagramUrl',
    twitter_url: 'twitterUrl',
    facebook_url: 'facebookUrl',
    linkedin_url: 'linkedinUrl',
    tiktok_url: 'tiktokUrl',
    youtube_url: 'youtubeUrl',
    hero_headline: 'heroHeadline',
    hero_subtext: 'heroSubtext',
    hero_image: 'heroImage',
    step_1_image: 'step1Image',
    step_2_image: 'step2Image',
    step_3_image: 'step3Image',
    step_4_image: 'step4Image',
};

function ImageField({ label, value, onChange }: { label: string; value: string | null; onChange: (url: string) => void }) {
    return (
        <div>
            <label className="block text-sm font-semibold mb-1.5">{label}</label>
            <div className="flex items-center gap-4">
                {value && <img src={value} alt={label} className="w-20 h-20 rounded-lg object-cover bg-gray-100" />}
                <ImageUploader onUploaded={onChange} label={value ? 'Replace image' : 'Upload image'} />
            </div>
        </div>
    );
}

function SiteSettingsInner() {
    const [settings, setSettings] = useState<Settings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');
    const [dirty, setDirty] = useState(false);

    useEffect(() => {
        fetch('/api/admin/site-settings')
            .then((r) => r.json())
            .then((data) => {
                if (data.settings) setSettings(data.settings);
                setLoading(false);
            });
    }, []);

    const setField = (field: keyof Settings, value: string) => {
        setSettings((prev) => (prev ? { ...prev, [field]: value } : prev));
        setDirty(true);
        setSaved(false);
    };

    const handleSave = async () => {
        if (!settings) return;
        setSaving(true);
        setError('');
        const payload: Record<string, string> = {};
        (Object.keys(FIELD_TO_KEY) as (keyof Settings)[]).forEach((field) => {
            payload[FIELD_TO_KEY[field]] = settings[field] ?? '';
        });
        const { ok, data } = await apiFetch('/api/admin/site-settings', payload, 'PUT');
        setSaving(false);
        if (!ok) {
            setError((data.error as string) || 'Could not save changes.');
            return;
        }
        setDirty(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    if (loading || !settings) return <div className="text-center py-20 text-black">Loading...</div>;

    return (
        <div className="space-y-6 max-w-2xl pb-28">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <SettingsIcon size={24} /> Site Settings
                </h1>
            </div>
            <p className="text-sm text-gray-500">
                These control the public tapconnect.ng marketing site. Make your changes below, then click <strong>Save Changes</strong> &mdash; nothing is saved until you do.
            </p>
            {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}

            <section className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
                <h2 className="font-bold text-lg">Contact &amp; Socials</h2>
                <div>
                    <label className="block text-sm font-semibold mb-1.5">WhatsApp Number</label>
                    <input
                        value={settings.whatsapp_number ?? ''}
                        onChange={(e) => setField('whatsapp_number', e.target.value)}
                        placeholder="e.g. 2348012345678 (with country code, no + or spaces)"
                        className="w-full px-4 py-3 rounded-lg bg-gray-50 outline-none text-sm"
                    />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                    {([
                        ['instagram_url', 'Instagram URL'],
                        ['twitter_url', 'X (Twitter) URL'],
                        ['facebook_url', 'Facebook URL'],
                        ['linkedin_url', 'LinkedIn URL'],
                        ['tiktok_url', 'TikTok URL'],
                        ['youtube_url', 'YouTube URL'],
                    ] as [keyof Settings, string][]).map(([field, label]) => (
                        <div key={field}>
                            <label className="block text-sm font-semibold mb-1.5">{label}</label>
                            <input
                                value={settings[field] ?? ''}
                                onChange={(e) => setField(field, e.target.value)}
                                placeholder="https://..."
                                className="w-full px-4 py-3 rounded-lg bg-gray-50 outline-none text-sm"
                            />
                        </div>
                    ))}
                </div>
            </section>

            <section className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
                <h2 className="font-bold text-lg">Hero Section</h2>
                <div>
                    <label className="block text-sm font-semibold mb-1.5">Headline</label>
                    <input
                        value={settings.hero_headline ?? ''}
                        onChange={(e) => setField('hero_headline', e.target.value)}
                        placeholder="Easier Connection."
                        className="w-full px-4 py-3 rounded-lg bg-gray-50 outline-none text-sm"
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold mb-1.5">Subtext</label>
                    <textarea
                        value={settings.hero_subtext ?? ''}
                        onChange={(e) => setField('hero_subtext', e.target.value)}
                        placeholder="Create stunning digital profiles..."
                        className="w-full px-4 py-3 rounded-lg bg-gray-50 outline-none text-sm min-h-[80px]"
                    />
                </div>
                <ImageField label="Hero background image" value={settings.hero_image} onChange={(url) => setField('hero_image', url)} />
            </section>

            <section className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
                <h2 className="font-bold text-lg">&quot;How It Works&quot; Step Images</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                    <ImageField label="Step 1 — Get Your Card" value={settings.step_1_image} onChange={(url) => setField('step_1_image', url)} />
                    <ImageField label="Step 2 — Tap or Scan" value={settings.step_2_image} onChange={(url) => setField('step_2_image', url)} />
                    <ImageField label="Step 3 — View Profile" value={settings.step_3_image} onChange={(url) => setField('step_3_image', url)} />
                    <ImageField label="Step 4 — Connect & Grow" value={settings.step_4_image} onChange={(url) => setField('step_4_image', url)} />
                </div>
            </section>

            <div className="fixed bottom-0 left-0 right-0 lg:left-64 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-4 z-30">
                {saved && (
                    <span className="text-sm text-green-600 font-semibold flex items-center gap-1">
                        <Check size={16} /> Saved
                    </span>
                )}
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving || !dirty}
                    className="bg-black text-white px-6 py-3 rounded-full font-semibold text-sm hover:bg-gray-800 disabled:opacity-50 flex items-center gap-2"
                >
                    <Save size={16} />
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
        </div>
    );
}

export default function SiteSettingsPage() {
    return (
        <AdminLayout>
            <SiteSettingsInner />
        </AdminLayout>
    );
}

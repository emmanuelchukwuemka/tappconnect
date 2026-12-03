import { useState, useEffect } from 'react';
import { Tag, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '@/layouts/admin-layout';
import { apiFetch } from '@/lib/api';

type PromoCode = {
    id: number;
    code: string;
    discount_percent: number;
    max_uses: number | null;
    used_count: number;
    expires_at: string | null;
    is_active: boolean;
};

function AdminPromoCodesInner() {
    const [codes, setCodes] = useState<PromoCode[]>([]);
    const [form, setForm] = useState({ code: '', discountPercent: '', maxUses: '', expiresAt: '' });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = async () => {
        const res = await fetch('/api/admin/promo-codes');
        const data = await res.json();
        if (data.codes) setCodes(data.codes);
        setLoading(false);
    };

    useEffect(() => {
        load();
    }, []);

    const addCode = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!form.discountPercent) {
            setError('Enter a discount percentage.');
            return;
        }
        const { ok, data } = await apiFetch('/api/admin/promo-codes', {
            code: form.code.trim() || undefined,
            discountPercent: parseInt(form.discountPercent, 10),
            maxUses: form.maxUses ? parseInt(form.maxUses, 10) : null,
            expiresAt: form.expiresAt || null,
        });
        if (!ok) {
            setError((data.error as string) || 'Could not create promo code');
            return;
        }
        setCodes([data.code as PromoCode, ...codes]);
        setForm({ code: '', discountPercent: '', maxUses: '', expiresAt: '' });
    };

    const toggleActive = async (code: PromoCode) => {
        setCodes(codes.map((c) => (c.id === code.id ? { ...c, is_active: !c.is_active } : c)));
        await apiFetch(`/api/admin/promo-codes/${code.code}`, { isActive: !code.is_active }, 'PUT');
    };

    const updateDiscount = async (code: PromoCode, discountPercent: number) => {
        if (!discountPercent || discountPercent < 1 || discountPercent > 100) return;
        setCodes(codes.map((c) => (c.id === code.id ? { ...c, discount_percent: discountPercent } : c)));
        await apiFetch(`/api/admin/promo-codes/${code.code}`, { discountPercent }, 'PUT');
    };

    const updateMaxUses = async (code: PromoCode, maxUses: string) => {
        const value = maxUses.trim() === '' ? null : parseInt(maxUses, 10);
        setCodes(codes.map((c) => (c.id === code.id ? { ...c, max_uses: value } : c)));
        await apiFetch(`/api/admin/promo-codes/${code.code}`, { maxUses: value }, 'PUT');
    };

    const updateExpiresAt = async (code: PromoCode, expiresAt: string) => {
        const value = expiresAt.trim() === '' ? null : expiresAt;
        setCodes(codes.map((c) => (c.id === code.id ? { ...c, expires_at: value } : c)));
        await apiFetch(`/api/admin/promo-codes/${code.code}`, { expiresAt: value }, 'PUT');
    };

    const deleteCode = async (code: PromoCode) => {
        setCodes(codes.filter((c) => c.id !== code.id));
        await apiFetch(`/api/admin/promo-codes/${code.code}`, undefined, 'DELETE');
    };

    if (loading) return <div className="text-center py-20 text-black">Loading...</div>;

    return (
        <div className="space-y-6 max-w-3xl">
            <h1 className="text-2xl font-bold flex items-center gap-2">
                <Tag size={24} /> Promo Codes
            </h1>

            <form onSubmit={addCode} className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
                {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}
                <div className="grid sm:grid-cols-4 gap-3">
                    <input
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                        placeholder="Code (optional, auto-generated)"
                        className="px-3 py-2 rounded-lg bg-gray-50 outline-none text-sm sm:col-span-2"
                    />
                    <input
                        type="number"
                        min={1}
                        max={100}
                        value={form.discountPercent}
                        onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                        placeholder="Discount %"
                        className="px-3 py-2 rounded-lg bg-gray-50 outline-none text-sm"
                    />
                    <input
                        type="number"
                        min={1}
                        value={form.maxUses}
                        onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                        placeholder="Max uses (optional)"
                        className="px-3 py-2 rounded-lg bg-gray-50 outline-none text-sm"
                    />
                </div>
                <div className="flex items-center gap-3">
                    <label className="text-sm text-gray-500">Expires (optional)</label>
                    <input
                        type="date"
                        value={form.expiresAt}
                        onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-gray-50 outline-none text-sm"
                    />
                    <button type="submit" className="ml-auto bg-black text-white px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2 hover:bg-gray-800">
                        <Plus size={16} /> Create Code
                    </button>
                </div>
            </form>

            <div className="bg-white rounded-2xl shadow-sm divide-y divide-gray-50">
                {codes.map((c) => (
                    <div key={c.id} className="flex flex-wrap items-center justify-between p-4 gap-3">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                            <span className="font-mono font-bold">{c.code}</span>
                            <span className="flex items-center gap-1 text-sm text-gray-500">
                                <input
                                    type="number"
                                    min={1}
                                    max={100}
                                    defaultValue={c.discount_percent}
                                    onBlur={(e) => updateDiscount(c, parseInt(e.target.value, 10))}
                                    className="w-16 px-2 py-1 rounded-lg bg-gray-50 outline-none text-sm text-center"
                                />
                                % off
                            </span>
                            <span className="text-gray-400 text-sm">used {c.used_count} /</span>
                            <input
                                type="number"
                                min={1}
                                defaultValue={c.max_uses ?? ''}
                                placeholder="∞"
                                onBlur={(e) => updateMaxUses(c, e.target.value)}
                                className="w-20 px-2 py-1 rounded-lg bg-gray-50 outline-none text-sm text-center"
                            />
                            <span className="text-gray-400 text-sm">expires</span>
                            <input
                                type="date"
                                defaultValue={c.expires_at ? c.expires_at.slice(0, 10) : ''}
                                onBlur={(e) => updateExpiresAt(c, e.target.value)}
                                className="px-2 py-1 rounded-lg bg-gray-50 outline-none text-sm"
                            />
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => toggleActive(c)}
                                className={`text-xs font-semibold px-3 py-1 rounded-full ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                            >
                                {c.is_active ? 'Active' : 'Disabled'}
                            </button>
                            <button onClick={() => deleteCode(c)} className="text-gray-400 hover:text-red-500">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
                {codes.length === 0 && <p className="text-black text-center py-10">No promo codes yet.</p>}
            </div>
        </div>
    );
}

export default function AdminPromoCodesPage() {
    return (
        <AdminLayout>
            <AdminPromoCodesInner />
        </AdminLayout>
    );
}

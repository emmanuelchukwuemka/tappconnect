import { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import { HelpCircle, ChevronDown, Mail, UserCircle, Factory, Truck, PartyPopper } from 'lucide-react';
import { getCart, cartTotal, clearCart, type CartItem } from '@/lib/cart';
import { ShopHeader } from '@/components/shop-header';
import { apiFetch } from '@/lib/api';

type DeliveryZone = { id: number; name: string; fee: number };

const ORDERING_STEPS = [
    { icon: Mail, title: 'Instant confirmation', body: "You'll get an email confirming your order and payment the moment you pay." },
    { icon: UserCircle, title: 'Set up your profile', body: "If you're new to TapConnect, you'll be guided to set up your digital profile — what shows up when your card is tapped." },
    { icon: Factory, title: 'We prepare your card', body: 'Your card is produced and quality-checked with your profile linked and ready to tap.' },
    { icon: Truck, title: 'Shipped to you', body: "You'll get a tracking number once it ships, with delivery handled based on your selected method." },
    { icon: PartyPopper, title: 'Tap to activate', body: "The first tap activates your card and takes you straight to your live profile. You're ready to connect." },
];

export default function CheckoutPage() {
    const [items, setItems] = useState<CartItem[]>([]);
    const [zones, setZones] = useState<DeliveryZone[]>([]);
    const [form, setForm] = useState({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        state: '',
        city: '',
        address: '',
        deliveryInstructions: '',
    });
    const [deliveryPaymentMethod, setDeliveryPaymentMethod] = useState<'prepaid' | 'cash_on_delivery'>('prepaid');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [promoCode, setPromoCode] = useState('');
    const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPercent: number } | null>(null);
    const [promoError, setPromoError] = useState('');
    const [promoLoading, setPromoLoading] = useState(false);
    const [showHowItWorks, setShowHowItWorks] = useState(false);

    useEffect(() => {
        setItems(getCart());
        fetch('/api/delivery-zones')
            .then((res) => res.json())
            .then((data) => {
                if (data.zones) setZones(data.zones);
            });
        fetch('/api/auth/me')
            .then((res) => res.json())
            .then((data) => {
                if (data.user) {
                    setForm((f) => ({
                        ...f,
                        customerName: f.customerName || data.user.name || '',
                        customerEmail: f.customerEmail || data.user.email || '',
                        customerPhone: f.customerPhone || data.user.phone || '',
                    }));
                }
            })
            .catch(() => {});
    }, []);

    const subtotal = cartTotal(items);
    const zone = zones.find((z) => z.name.toLowerCase() === form.city.trim().toLowerCase());
    const deliveryFee = zone?.fee ?? zones.find((z) => z.name === 'Other')?.fee ?? 0;
    const discountAmount = appliedPromo ? Math.round((subtotal * appliedPromo.discountPercent) / 100) : 0;
    const discountedSubtotal = subtotal - discountAmount;
    const total = discountedSubtotal + deliveryFee;
    const chargeNow = deliveryPaymentMethod === 'cash_on_delivery' ? discountedSubtotal : total;

    const applyPromoCode = async () => {
        setPromoError('');
        if (!promoCode.trim()) return;
        setPromoLoading(true);
        try {
            const res = await fetch(`/api/promo-codes/validate?code=${encodeURIComponent(promoCode.trim())}`);
            const data = await res.json();
            if (!res.ok) throw new Error((data.error as string) || 'Invalid promo code');
            setAppliedPromo({ code: data.code as string, discountPercent: data.discountPercent as number });
        } catch (err) {
            setAppliedPromo(null);
            setPromoError(err instanceof Error ? err.message : 'Invalid promo code');
        } finally {
            setPromoLoading(false);
        }
    };

    const removePromoCode = () => {
        setAppliedPromo(null);
        setPromoCode('');
        setPromoError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { ok, data } = await apiFetch('/api/orders', {
                items: items.map((i) => ({
                    productId: i.productId,
                    color: i.color,
                    customization: i.customization,
                    quantity: i.quantity,
                    customizationNotes: i.customizationNotes,
                    customizationFileUrl: i.customizationFileUrl,
                })),
                ...form,
                deliveryPaymentMethod: deliveryFee > 0 ? deliveryPaymentMethod : 'prepaid',
                promoCode: appliedPromo?.code,
            });
            if (!ok) throw new Error((data.error as string) || 'Could not place order');

            clearCart();

            if (data.authorizationUrl) {
                window.location.href = data.authorizationUrl as string;
            } else {
                const order = data.order as { orderNumber: string };
                window.location.href = `/orders/${order.orderNumber}`;
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
            setLoading(false);
        }
    };

    if (items.length === 0) {
        return (
            <>
                <Head title="Checkout | TapConnect" />
                <div className="min-h-screen bg-[#E8E5E0]">
                    <ShopHeader />
                    <div className="pt-24 px-4 text-center">
                        <h1 className="text-2xl font-bold text-[#181818] mb-3">Your cart is empty</h1>
                        <div className="flex items-center justify-center gap-4 text-sm">
                            <Link href="/" className="text-[#66635F] font-semibold hover:text-black hover:underline">
                                Go home
                            </Link>
                            <span className="text-[#D4D0C9]">&middot;</span>
                            <Link href="/marketplace" className="text-black font-semibold hover:underline">
                                Browse the marketplace
                            </Link>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Checkout | TapConnect" />
            <div className="min-h-screen bg-[#E8E5E0]">
                <ShopHeader />
                <div className="max-w-3xl mx-auto pt-16 pb-20 px-4 grid md:grid-cols-[1fr_320px] gap-8 items-start">
                    <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-sm space-y-4 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                            <h1 className="text-2xl font-bold">Checkout</h1>
                            <button
                                type="button"
                                onClick={() => setShowHowItWorks(!showHowItWorks)}
                                className="flex items-center gap-1.5 text-sm font-semibold text-[#66635F] hover:text-black"
                            >
                                <HelpCircle size={16} />
                                How does ordering work?
                                <ChevronDown size={14} className={`transition-transform ${showHowItWorks ? 'rotate-180' : ''}`} />
                            </button>
                        </div>

                        {showHowItWorks && (
                            <div className="bg-[#E8E5E0] rounded-2xl p-5 space-y-4">
                                {ORDERING_STEPS.map((step, i) => {
                                    const Icon = step.icon;
                                    return (
                                        <div key={i} className="flex gap-3">
                                            <span className="shrink-0 w-8 h-8 rounded-full bg-[#181818] text-white flex items-center justify-center">
                                                <Icon size={15} />
                                            </span>
                                            <div>
                                                <p className="font-semibold text-sm">{step.title}</p>
                                                <p className="text-xs text-[#66635F] leading-relaxed">{step.body}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}

                        <div className="grid sm:grid-cols-2 gap-3">
                            <input required placeholder="Full name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="px-4 py-3 rounded-lg bg-[#E8E5E0] outline-none" />
                            <input
                                required
                                type="tel"
                                placeholder="Phone number"
                                value={form.customerPhone}
                                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                                className="px-4 py-3 rounded-lg bg-[#E8E5E0] outline-none"
                            />
                        </div>
                        <input required type="email" placeholder="Email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} className="w-full px-4 py-3 rounded-lg bg-[#E8E5E0] outline-none" />

                        <div className="grid sm:grid-cols-2 gap-3">
                            <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="px-4 py-3 rounded-lg bg-[#E8E5E0] outline-none" />
                            <input
                                required
                                list="city-zones"
                                placeholder="City"
                                value={form.city}
                                onChange={(e) => setForm({ ...form, city: e.target.value })}
                                className="px-4 py-3 rounded-lg bg-[#E8E5E0] outline-none"
                            />
                            <datalist id="city-zones">
                                {zones.map((z) => (
                                    <option key={z.id} value={z.name} />
                                ))}
                            </datalist>
                        </div>

                        <textarea required placeholder="Delivery address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-4 py-3 rounded-lg bg-[#E8E5E0] outline-none min-h-[80px]" />
                        <textarea
                            placeholder="Additional delivery instructions (optional)"
                            value={form.deliveryInstructions}
                            onChange={(e) => setForm({ ...form, deliveryInstructions: e.target.value })}
                            className="w-full px-4 py-3 rounded-lg bg-[#E8E5E0] outline-none min-h-[60px]"
                        />

                        {deliveryFee > 0 && (
                            <div>
                                <p className="text-sm font-semibold text-[#181818] mb-2">How do you want to pay?</p>
                                <div className="space-y-2">
                                    <label className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border cursor-pointer ${deliveryPaymentMethod === 'prepaid' ? 'border-[#181818] bg-[#E8E5E0]' : 'border-[#D4D0C9]'}`}>
                                        <span className="flex items-center gap-3">
                                            <input type="radio" name="deliveryPaymentMethod" checked={deliveryPaymentMethod === 'prepaid'} onChange={() => setDeliveryPaymentMethod('prepaid')} className="accent-[#181818]" />
                                            <span className="text-sm">
                                                Pay product + delivery now
                                                <span className="block text-xs text-[#66635F]">One payment, nothing to pay on arrival.</span>
                                            </span>
                                        </span>
                                        <span className="font-semibold text-sm whitespace-nowrap">&#8358;{total.toLocaleString()}</span>
                                    </label>
                                    <label className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border cursor-pointer ${deliveryPaymentMethod === 'cash_on_delivery' ? 'border-[#181818] bg-[#E8E5E0]' : 'border-[#D4D0C9]'}`}>
                                        <span className="flex items-center gap-3">
                                            <input type="radio" name="deliveryPaymentMethod" checked={deliveryPaymentMethod === 'cash_on_delivery'} onChange={() => setDeliveryPaymentMethod('cash_on_delivery')} className="accent-[#181818]" />
                                            <span className="text-sm">
                                                Pay for the product only now
                                                <span className="block text-xs text-[#66635F]">Pay &#8358;{deliveryFee.toLocaleString()} delivery fee in cash when it arrives.</span>
                                            </span>
                                        </span>
                                        <span className="font-semibold text-sm whitespace-nowrap">&#8358;{discountedSubtotal.toLocaleString()}</span>
                                    </label>
                                </div>
                            </div>
                        )}

                        <div>
                            {appliedPromo ? (
                                <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-green-50 text-green-700 text-sm">
                                    <span>
                                        Promo <strong>{appliedPromo.code}</strong> applied — {appliedPromo.discountPercent}% off
                                    </span>
                                    <button type="button" onClick={removePromoCode} className="font-semibold hover:underline">
                                        Remove
                                    </button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <input
                                        value={promoCode}
                                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                                        placeholder="Promo code (optional)"
                                        className="flex-1 px-4 py-3 rounded-lg bg-[#E8E5E0] outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={applyPromoCode}
                                        disabled={promoLoading || !promoCode.trim()}
                                        className="px-5 py-3 rounded-lg bg-[#181818] text-white font-semibold text-sm disabled:opacity-50"
                                    >
                                        {promoLoading ? 'Checking...' : 'Apply'}
                                    </button>
                                </div>
                            )}
                            {promoError && <p className="text-red-500 text-xs mt-1">{promoError}</p>}
                        </div>

                        <p className="text-xs text-[#66635F] text-center">
                            After payment you&apos;ll get an email confirmation, then we&apos;ll guide you through setting up your profile before your card ships.
                        </p>

                        <button type="submit" disabled={loading} className="w-full bg-[#181818] text-white py-4 rounded-full font-semibold text-lg hover:bg-[#181818]/90 disabled:opacity-60">
                            {loading ? 'Placing order...' : `Pay ₦${chargeNow.toLocaleString()}`}
                        </button>
                    </form>

                    <div className="bg-white rounded-3xl p-6 shadow-sm space-y-3">
                        <h2 className="font-bold text-lg mb-2">Order Summary</h2>
                        {items.map((item, i) => (
                            <div key={i} className="flex justify-between text-sm">
                                <span className="text-[#66635F]">
                                    {item.name} &times;{item.quantity}
                                </span>
                                <span className="font-medium">&#8358;{((item.unitPrice + (item.customization ? item.customizationPrice : 0)) * item.quantity).toLocaleString()}</span>
                            </div>
                        ))}
                        {appliedPromo && (
                            <div className="flex justify-between text-sm text-green-600">
                                <span>Discount ({appliedPromo.code})</span>
                                <span className="font-medium">-&#8358;{discountAmount.toLocaleString()}</span>
                            </div>
                        )}
                        <div className="border-t border-[#D4D0C9] pt-3 flex justify-between text-sm">
                            <span className="text-[#66635F]">Delivery</span>
                            <span className={`font-medium ${deliveryFee === 0 ? 'text-green-600' : ''}`}>{deliveryFee === 0 ? 'Free' : `₦${deliveryFee.toLocaleString()}`}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg pt-2 border-t border-[#D4D0C9]">
                            <span>Total</span>
                            <span>&#8358;{total.toLocaleString()}</span>
                        </div>
                        {deliveryFee > 0 && deliveryPaymentMethod === 'cash_on_delivery' && (
                            <div className="text-xs text-[#66635F] space-y-0.5 pt-1">
                                <div className="flex justify-between">
                                    <span>Pay now</span>
                                    <span className="font-semibold">&#8358;{discountedSubtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Due on delivery (cash)</span>
                                    <span className="font-semibold">&#8358;{deliveryFee.toLocaleString()}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

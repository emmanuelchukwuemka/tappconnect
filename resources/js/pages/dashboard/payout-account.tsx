import { useState, useEffect } from 'react';
import { Banknote, CheckCircle2, Loader2 } from 'lucide-react';
import DashboardLayout from '@/layouts/dashboard-layout';
import { apiFetch } from '@/lib/api';

type Bank = { name: string; code: string };

type Me = {
    plan: string;
    paystack_bank_name?: string | null;
    paystack_account_number?: string | null;
    paystack_account_name?: string | null;
};

function PayoutAccountInner() {
    const [me, setMe] = useState<Me | null>(null);
    const [banks, setBanks] = useState<Bank[]>([]);
    const [bankCode, setBankCode] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [resolvedName, setResolvedName] = useState('');
    const [resolving, setResolving] = useState(false);
    const [connecting, setConnecting] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch('/api/auth/me').then((r) => r.json()),
            fetch('/api/payout-account/banks').then((r) => r.json()),
        ]).then(([meData, bankData]) => {
            if (meData.user) setMe(meData.user);
            if (bankData.banks) setBanks(bankData.banks);
            setLoading(false);
        });
    }, []);

    const isPro = me?.plan === 'pro';
    const isConnected = !!me?.paystack_account_number;

    const handleResolve = async () => {
        setError('');
        setResolvedName('');
        if (!bankCode || accountNumber.length < 10) {
            setError('Select a bank and enter a valid account number.');
            return;
        }
        setResolving(true);
        try {
            const { ok, data } = await apiFetch('/api/payout-account/resolve', { bankCode, accountNumber }, 'POST');
            if (!ok) throw new Error((data.error as string) || 'Could not verify that account number.');
            setResolvedName(data.accountName as string);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setResolving(false);
        }
    };

    const handleConnect = async () => {
        setError('');
        if (!resolvedName) return;
        setConnecting(true);
        try {
            const bankName = banks.find((b) => b.code === bankCode)?.name || '';
            const { ok, data } = await apiFetch(
                '/api/payout-account',
                { bankCode, bankName, accountNumber, accountName: resolvedName },
                'POST',
            );
            if (!ok) throw new Error((data.error as string) || 'Could not connect your payout account.');
            setMe((prev) => (prev ? { ...prev, paystack_bank_name: bankName, paystack_account_number: accountNumber, paystack_account_name: resolvedName } : prev));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setConnecting(false);
        }
    };

    const handleDisconnect = async () => {
        await apiFetch('/api/payout-account', undefined, 'DELETE');
        setMe((prev) => (prev ? { ...prev, paystack_bank_name: null, paystack_account_number: null, paystack_account_name: null } : prev));
        setBankCode('');
        setAccountNumber('');
        setResolvedName('');
    };

    if (loading) return <div className="text-center py-20 text-black">Loading...</div>;

    return (
        <div className="space-y-6 max-w-xl">
            <h1 className="text-2xl font-bold flex items-center gap-2">
                <Banknote size={24} /> Payout Account
            </h1>
            <p className="text-sm text-gray-500">
                Connect your bank account so customers can pay for your store products directly &mdash; the money goes straight to you, minus TapConnect&apos;s
                small commission.
            </p>

            {!isPro ? (
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                    <p className="text-sm text-gray-500">Direct checkout for your store is a Pro feature. Upgrade to connect a payout account.</p>
                </div>
            ) : isConnected ? (
                <div className="bg-white rounded-2xl p-6 shadow-sm space-y-3">
                    <div className="flex items-center gap-2 text-green-600 font-semibold text-sm">
                        <CheckCircle2 size={18} /> Payout account connected
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                        <p>
                            <span className="text-gray-400">Bank:</span> {me?.paystack_bank_name}
                        </p>
                        <p>
                            <span className="text-gray-400">Account:</span> &bull;&bull;&bull;&bull;{me?.paystack_account_number?.slice(-4)}
                        </p>
                        <p>
                            <span className="text-gray-400">Name:</span> {me?.paystack_account_name}
                        </p>
                    </div>
                    <button onClick={handleDisconnect} className="text-sm text-red-500 font-semibold hover:underline">
                        Disconnect
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
                    {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}

                    <div>
                        <label className="block text-sm font-semibold mb-1.5">Bank</label>
                        <select
                            value={bankCode}
                            onChange={(e) => {
                                setBankCode(e.target.value);
                                setResolvedName('');
                            }}
                            className="w-full px-4 py-3 rounded-lg bg-gray-50 outline-none text-sm"
                        >
                            <option value="">Select your bank</option>
                            {banks.map((b) => (
                                <option key={b.code} value={b.code}>
                                    {b.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-1.5">Account Number</label>
                        <input
                            value={accountNumber}
                            onChange={(e) => {
                                setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 10));
                                setResolvedName('');
                            }}
                            placeholder="0123456789"
                            className="w-full px-4 py-3 rounded-lg bg-gray-50 outline-none text-sm"
                        />
                    </div>

                    {resolvedName ? (
                        <div className="flex items-center gap-2 text-green-600 text-sm font-semibold">
                            <CheckCircle2 size={16} /> {resolvedName}
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={handleResolve}
                            disabled={resolving || !bankCode || accountNumber.length < 10}
                            className="text-sm font-semibold text-black border border-gray-200 rounded-full px-4 py-2 hover:bg-gray-50 disabled:opacity-50 flex items-center gap-2"
                        >
                            {resolving && <Loader2 size={14} className="animate-spin" />}
                            Verify account
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={handleConnect}
                        disabled={connecting || !resolvedName}
                        className="w-full bg-black text-white py-3 rounded-full font-semibold text-sm hover:bg-gray-800 disabled:opacity-50"
                    >
                        {connecting ? 'Connecting...' : 'Connect this account'}
                    </button>
                </div>
            )}
        </div>
    );
}

export default function PayoutAccountPage() {
    return (
        <DashboardLayout>
            <PayoutAccountInner />
        </DashboardLayout>
    );
}

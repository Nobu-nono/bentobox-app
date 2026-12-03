import React, { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputError from '@/Components/InputError';
import { formatRupiah } from '@/Utils/formatters';
import {
    Building2,
    Check,
    CheckCircle2,
    Copy,
    QrCode,
    ShieldCheck,
    Wallet,
    X,
} from 'lucide-react';

const PAYMENT_METHODS = [
    {
        id: 'QRIS',
        name: 'QRIS',
        description: 'Scan QR Instan (Semua E-Wallet & M-Banking)',
        icon: QrCode,
    },
    {
        id: 'BRIVA',
        name: 'BRIVA',
        description: 'Virtual Account Bank BRI',
        icon: Building2,
    },
    {
        id: 'GoPay',
        name: 'GoPay',
        description: 'Dompet Digital GoPay Instant Pay',
        icon: Wallet,
    },
];

const generateDummyCode = (method) => {
    const randomDigits = (length) =>
        Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');

    if (method === 'BRIVA') {
        return `88081${randomDigits(10)}`;
    }
    if (method === 'GoPay') {
        return `GOPAY-${randomDigits(12)}`;
    }
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const suffix = Array.from(
        { length: 10 },
        () => chars[Math.floor(Math.random() * chars.length)],
    ).join('');
    return `QRIS-BB-${suffix}`;
};

export default function PaymentCheckoutModal({ show, subscription, onClose }) {
    const [copied, setCopied] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        subscription_id: '',
        payment_method: 'QRIS',
        payment_code: '',
    });

    useEffect(() => {
        if (show && subscription) {
            clearErrors();
            setCopied(false);
            setData({
                subscription_id: subscription.id,
                payment_method: 'QRIS',
                payment_code: generateDummyCode('QRIS'),
            });
        }
    }, [show, subscription?.id]);

    const handleSelectMethod = (methodId) => {
        setCopied(false);
        setData((prev) => ({
            ...prev,
            payment_method: methodId,
            payment_code: generateDummyCode(methodId),
        }));
    };

    const handleCopyCode = async () => {
        if (!data.payment_code) return;
        try {
            await navigator.clipboard.writeText(data.payment_code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard API may be unavailable in non-HTTPS environments.
        }
    };

    const handleClose = () => {
        if (processing) return;
        reset();
        onClose();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('payments.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    if (!subscription) {
        return null;
    }

    const menuName = subscription.delivery_schedules?.[0]?.menu?.name;

    return (
        <Modal show={show} onClose={handleClose} maxWidth="lg">
            <form onSubmit={handleSubmit} className="p-6">
                <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-600 px-3 py-1 text-xs font-bold text-red-600">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Instant Checkout Simulasi
                        </span>
                        <h3 className="mt-2 text-xl font-extrabold text-gray-900">
                            Pembayaran Langganan BentoBox
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Ringkasan Tagihan */}
                <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-bold text-gray-900">
                                {subscription.package_name}
                            </p>
                            <p className="mt-0.5 text-xs text-gray-500">
                                {subscription.duration_days} Hari
                                {menuName ? ` • ${menuName}` : ''}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-medium text-gray-500">Total Tagihan</p>
                            <p className="text-xl font-extrabold text-red-600">
                                {formatRupiah(subscription.total_price)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Pilihan Metode Bayar */}
                <div className="mt-5">
                    <p className="text-sm font-bold text-gray-900">
                        1. Pilih Metode Pembayaran
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {PAYMENT_METHODS.map((method) => {
                            const Icon = method.icon;
                            const isSelected = data.payment_method === method.id;

                            return (
                                <button
                                    key={method.id}
                                    type="button"
                                    onClick={() => handleSelectMethod(method.id)}
                                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${isSelected
                                        ? 'border-red-600 bg-red-50/40 ring-1 ring-red-600'
                                        : 'border-gray-200 bg-white hover:border-red-300'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div
                                            className={`flex h-9 w-9 items-center justify-center rounded-lg ${isSelected
                                                ? 'bg-red-600 text-white'
                                                : 'bg-gray-100 text-gray-600'
                                                }`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        {isSelected && (
                                            <CheckCircle2 className="h-5 w-5 text-red-600" />
                                        )}
                                    </div>
                                    <div className="mt-3">
                                        <p className="text-sm font-extrabold text-gray-900">
                                            {method.name}
                                        </p>
                                        <p className="mt-0.5 text-[11px] leading-snug text-gray-500">
                                            {method.description}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    <InputError message={errors.payment_method} className="mt-1.5" />
                </div>

                {/* Kode Bayar / Virtual Account */}
                <div className="mt-5 rounded-2xl border border-dashed border-red-200 bg-red-50/30 p-4">
                    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                        <div className="w-full flex-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                {data.payment_method === 'BRIVA'
                                    ? 'Nomor Virtual Account BRIVA'
                                    : data.payment_method === 'GoPay'
                                        ? 'Kode Pembayaran GoPay'
                                        : 'Kode Referensi QRIS'}
                            </p>
                            <div className="mt-1.5 flex items-center gap-2">
                                <span className="font-mono text-lg font-extrabold tracking-wide text-gray-900">
                                    {data.payment_code}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleCopyCode}
                                    className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                                            Tersalin
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="h-3.5 w-3.5" />
                                            Salin
                                        </>
                                    )}
                                </button>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-gray-500">
                                Mode simulasi aktif: klik tombol di bawah untuk langsung menandai
                                tagihan lunas dan mengaktifkan paket langganan Anda.
                            </p>
                        </div>

                        {data.payment_method === 'QRIS' && (
                            <div className="flex h-24 w-24 flex-shrink-0 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-2 shadow-sm">
                                <QrCode className="h-14 w-14 text-gray-800" />
                            </div>
                        )}
                    </div>
                </div>

                <InputError message={errors.subscription_id} className="mt-2" />

                <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                    <SecondaryButton type="button" onClick={handleClose} disabled={processing}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        disabled={processing}
                        className="justify-center bg-red-600 px-6 py-3 text-xs font-bold hover:bg-red-700 focus:bg-red-700 active:bg-red-800"
                    >
                        {processing ? 'Memproses...' : 'Simulasikan Pembayaran Berhasil'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

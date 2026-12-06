import React, { useEffect, useMemo, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Head, useForm } from '@inertiajs/react';
import { formatRupiah, formatTanggalIndo } from '@/Utils/formatters';
import {
    Building2,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    CreditCard,
    QrCode,
    ShieldAlert,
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

export default function Index({ penalties = [], canManage = false }) {
    const [filter, setFilter] = useState('all');
    const [settlingPenalty, setSettlingPenalty] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('QRIS');
    const [paymentCode, setPaymentCode] = useState('');
    const [copied, setCopied] = useState(false);

    const { put, processing } = useForm({
        is_settled: true,
    });

    const filteredPenalties = useMemo(() => {
        if (filter === 'unsettled') return penalties.filter((p) => !p.is_settled);
        if (filter === 'settled') return penalties.filter((p) => Boolean(p.is_settled));
        return penalties;
    }, [penalties, filter]);

    useEffect(() => {
        if (settlingPenalty) {
            setPaymentMethod('QRIS');
            setPaymentCode(generateDummyCode('QRIS'));
            setCopied(false);
        }
    }, [settlingPenalty?.id]);

    const handleSelectMethod = (methodId) => {
        setPaymentMethod(methodId);
        setPaymentCode(generateDummyCode(methodId));
        setCopied(false);
    };

    const handleCopyCode = async () => {
        if (!paymentCode) return;
        try {
            await navigator.clipboard.writeText(paymentCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard API may be unavailable in non-HTTPS environments.
        }
    };

    const handleCloseModal = () => {
        if (processing) return;
        setSettlingPenalty(null);
    };

    const handleSettleSubmit = (e) => {
        e.preventDefault();
        if (!settlingPenalty) return;

        put(route('cutoff-penalties.update', settlingPenalty.id), {
            preserveScroll: true,
            onSuccess: () => setSettlingPenalty(null),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-bold leading-tight text-gray-800">
                    {canManage ? 'Log Denda Cut-off Pelanggan' : 'Riwayat Denda Cut-off'}
                </h2>
            }
        >
            <Head title="Denda Cut-off" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex flex-col gap-4 border-b border-gray-100 p-6 lg:flex-row lg:items-center lg:justify-between">
                            <h3 className="text-lg font-extrabold text-gray-900">
                                Daftar Denda Keterlambatan
                            </h3>

                            <div className="flex flex-wrap gap-2">
                                {[
                                    { key: 'all', label: 'Semua' },
                                    { key: 'unsettled', label: 'Belum Lunas' },
                                    { key: 'settled', label: 'Lunas' },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setFilter(tab.key)}
                                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                                            filter === tab.key
                                                ? 'border-red-600 bg-red-600 text-white shadow-sm'
                                                : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {filteredPenalties.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                                    <ShieldAlert className="h-7 w-7" />
                                </div>
                                <h4 className="mt-4 text-base font-bold text-gray-900">
                                    Tidak ada catatan denda cut-off
                                </h4>
                                <p className="mt-1 max-w-md text-sm text-gray-500">
                                    Seluruh perubahan jadwal dilakukan sebelum batas cut-off H-1
                                    pukul 20.00.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-100 text-left text-sm">
                                    <thead className="bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                                        <tr>
                                            <th className="px-6 py-3.5">Tanggal Kirim</th>
                                            {canManage && (
                                                <th className="px-6 py-3.5">Customer</th>
                                            )}
                                            <th className="px-6 py-3.5">Menu & Paket</th>
                                            <th className="px-6 py-3.5">Alasan</th>
                                            <th className="px-6 py-3.5">Nominal Denda</th>
                                            <th className="px-6 py-3.5 text-center">Status</th>
                                            <th className="px-6 py-3.5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 bg-white">
                                        {filteredPenalties.map((penalty) => {
                                            const schedule = penalty.delivery_schedule;
                                            const isSettled = Boolean(penalty.is_settled);

                                            return (
                                                <tr
                                                    key={penalty.id}
                                                    className="transition hover:bg-gray-50/70"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-gray-900">
                                                        {formatTanggalIndo(schedule?.delivery_date)}
                                                    </td>

                                                    {canManage && (
                                                        <td className="whitespace-nowrap px-6 py-4">
                                                            <p className="font-semibold text-gray-900">
                                                                {penalty.user?.name || '-'}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                {penalty.user?.email || '-'}
                                                            </p>
                                                        </td>
                                                    )}

                                                    <td className="px-6 py-4">
                                                        <p className="font-bold text-gray-900">
                                                            {schedule?.menu?.name || '-'}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {schedule?.subscription?.package_name ||
                                                                '-'}
                                                        </p>
                                                    </td>

                                                    <td className="max-w-xs px-6 py-4 text-xs text-gray-600">
                                                        {penalty.reason || '-'}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 font-extrabold text-gray-900">
                                                        {formatRupiah(penalty.penalty_amount)}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-center">
                                                        <div className="group relative inline-flex justify-center">
                                                            <span
                                                                aria-label={
                                                                    isSettled
                                                                        ? 'Lunas'
                                                                        : 'Belum Lunas'
                                                                }
                                                                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ring-1 transition-transform duration-150 group-hover:scale-105 ${
                                                                    isSettled
                                                                        ? 'border-emerald-200 bg-emerald-50/80 text-emerald-600 ring-emerald-500/10'
                                                                        : 'border-amber-200 bg-amber-50/80 text-amber-600 ring-amber-500/10'
                                                                }`}
                                                            >
                                                                {isSettled ? (
                                                                    <CheckCircle2 className="h-5 w-5 stroke-[2.2]" />
                                                                ) : (
                                                                    <Clock className="h-5 w-5 stroke-[2.2]" />
                                                                )}
                                                            </span>
                                                            <span className="pointer-events-none absolute right-full top-1/2 z-10 mr-2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
                                                                {isSettled
                                                                    ? 'Lunas'
                                                                    : 'Belum Lunas'}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-right">
                                                        {!isSettled ? (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setSettlingPenalty(penalty)
                                                                }
                                                                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-red-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/40"
                                                            >
                                                                <CreditCard className="h-4 w-4" />
                                                                {canManage
                                                                    ? 'Tandai Lunas'
                                                                    : 'Lunasi Denda'}
                                                            </button>
                                                        ) : (
                                                            <span className="text-xs font-semibold text-gray-400">
                                                                Terlunasi
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            </div>

            <Modal
                show={Boolean(settlingPenalty)}
                onClose={handleCloseModal}
                maxWidth={canManage ? 'md' : 'lg'}
            >
                {settlingPenalty && (
                    <form onSubmit={handleSettleSubmit} className="p-6">
                        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
                            <div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    {canManage
                                        ? 'Konfirmasi Pelunasan Denda'
                                        : 'Instant Checkout Simulasi'}
                                </span>
                                <h3 className="mt-2 text-xl font-extrabold text-gray-900">
                                    {canManage
                                        ? 'Tandai Denda Cut-off Lunas'
                                        : 'Pelunasan Denda Cut-off'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Ringkasan Denda */}
                        <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50 p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-gray-900">
                                        {settlingPenalty.delivery_schedule?.menu?.name ||
                                            'Jadwal BentoBox'}
                                    </p>
                                    <p className="mt-0.5 text-xs text-gray-500">
                                        {formatTanggalIndo(
                                            settlingPenalty.delivery_schedule?.delivery_date,
                                        )}
                                        {settlingPenalty.delivery_schedule?.subscription
                                            ?.package_name
                                            ? ` • ${settlingPenalty.delivery_schedule.subscription.package_name}`
                                            : ''}
                                    </p>
                                    {canManage && settlingPenalty.user && (
                                        <p className="mt-1 text-xs font-semibold text-gray-700">
                                            Customer: {settlingPenalty.user.name} (
                                            {settlingPenalty.user.email})
                                        </p>
                                    )}
                                    {settlingPenalty.reason && (
                                        <p className="mt-1 text-xs text-gray-500">
                                            Alasan: {settlingPenalty.reason}
                                        </p>
                                    )}
                                </div>
                                <div className="flex-shrink-0 text-right">
                                    <p className="text-xs font-medium text-gray-500">
                                        Total Denda
                                    </p>
                                    <p className="text-xl font-extrabold text-red-600">
                                        {formatRupiah(settlingPenalty.penalty_amount)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {!canManage && (
                            <>
                                <div className="mt-5">
                                    <p className="text-sm font-bold text-gray-900">
                                        1. Pilih Metode Pembayaran
                                    </p>
                                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                        {PAYMENT_METHODS.map((method) => {
                                            const Icon = method.icon;
                                            const isSelected = paymentMethod === method.id;

                                            return (
                                                <button
                                                    key={method.id}
                                                    type="button"
                                                    onClick={() => handleSelectMethod(method.id)}
                                                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                                                        isSelected
                                                            ? 'border-red-600 bg-red-50/40 ring-1 ring-red-600'
                                                            : 'border-gray-200 bg-white hover:border-red-300'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div
                                                            className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                                                                isSelected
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
                                </div>

                                <div className="mt-5 rounded-2xl border border-dashed border-red-200 bg-red-50/30 p-4">
                                    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                                        <div className="w-full flex-1">
                                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                {paymentMethod === 'BRIVA'
                                                    ? 'Nomor Virtual Account BRIVA'
                                                    : paymentMethod === 'GoPay'
                                                      ? 'Kode Pembayaran GoPay'
                                                      : 'Kode Referensi QRIS'}
                                            </p>
                                            <div className="mt-1.5 flex items-center gap-2">
                                                <span className="font-mono text-lg font-extrabold tracking-wide text-gray-900">
                                                    {paymentCode}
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
                                                Mode simulasi aktif: klik tombol di bawah untuk
                                                langsung menandai denda cut-off sebagai lunas.
                                            </p>
                                        </div>

                                        {paymentMethod === 'QRIS' && (
                                            <div className="flex h-24 w-24 flex-shrink-0 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-2 shadow-sm">
                                                <QrCode className="h-14 w-14 text-gray-800" />
                                                <span className="mt-1 text-[10px] font-bold tracking-wider text-red-600">
                                                    QRIS DEMO
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                            <SecondaryButton
                                type="button"
                                onClick={handleCloseModal}
                                disabled={processing}
                            >
                                Batal
                            </SecondaryButton>
                            <PrimaryButton
                                disabled={processing}
                                className="justify-center bg-red-600 px-6 py-3 text-xs font-bold hover:bg-red-700 focus:bg-red-700 active:bg-red-800"
                            >
                                {processing
                                    ? 'Memproses...'
                                    : canManage
                                      ? 'Konfirmasi Denda Lunas'
                                      : 'Simulasikan Pelunasan Berhasil'}
                            </PrimaryButton>
                        </div>
                    </form>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}

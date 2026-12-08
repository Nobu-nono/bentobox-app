import React, { useEffect, useMemo, useRef, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PaymentCheckoutModal from '@/Components/PaymentCheckoutModal';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { Head, Link, router } from '@inertiajs/react';
import { formatRupiah, formatTanggalIndo } from '@/Utils/formatters';
import {
    Calendar,
    CheckCircle2,
    Clock,
    CreditCard,
    Eye,
    Receipt,
    ShoppingBag,
    Wallet,
    X,
    XCircle,
} from 'lucide-react';

const STATUS_BADGES = {
    verified: {
        label: 'Lunas',
        className: 'border-emerald-300 text-emerald-600',
        icon: CheckCircle2,
    },
    completed: {
        label: 'Lunas',
        className: 'border-emerald-300 text-emerald-600',
        icon: CheckCircle2,
    },
    pending: {
        label: 'Menunggu',
        className: 'border-amber-300 text-amber-600',
        icon: Clock,
    },
    rejected: {
        label: 'Ditolak',
        className: 'border-red-300 text-red-600',
        icon: XCircle,
    },
    failed: {
        label: 'Gagal',
        className: 'border-red-300 text-red-600',
        icon: XCircle,
    },
};

const formatDateTimeIndo = (value) => {
    if (!value) return '-';
    return new Date(value).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function Index({
    payments = [],
    pendingSubscriptions = [],
    canManage = false,
    selectedSubscriptionId = null,
}) {
    const [checkoutSubscription, setCheckoutSubscription] = useState(null);
    const [detailPayment, setDetailPayment] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const autoOpenedSubscriptionIdRef = useRef(null);

    useEffect(() => {
        if (
            selectedSubscriptionId &&
            String(autoOpenedSubscriptionIdRef.current) !== String(selectedSubscriptionId) &&
            pendingSubscriptions.length > 0
        ) {
            const match = pendingSubscriptions.find(
                (sub) => String(sub.id) === String(selectedSubscriptionId),
            );
            if (match) {
                autoOpenedSubscriptionIdRef.current = selectedSubscriptionId;
                setCheckoutSubscription(match);
            }
        }
    }, [selectedSubscriptionId, pendingSubscriptions]);

    const currentMonthLabel = useMemo(() => {
        return new Date().toLocaleDateString('id-ID', {
            month: 'long',
            year: 'numeric',
        });
    }, []);

    const currentMonthIncome = useMemo(() => {
        if (!canManage) return 0;
        const now = new Date();
        const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

        return payments
            .filter((p) => {
                if (!['verified', 'completed'].includes(p.status)) return false;
                const d = new Date(p.paid_at || p.created_at);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                return key === currentKey;
            })
            .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    }, [payments, canManage]);

    const filteredPayments = useMemo(() => {
        if (statusFilter === 'all') return payments;
        if (statusFilter === 'verified') {
            return payments.filter((p) => ['verified', 'completed'].includes(p.status));
        }
        if (statusFilter === 'rejected') {
            return payments.filter((p) => ['rejected', 'failed'].includes(p.status));
        }
        return payments.filter((p) => p.status === statusFilter);
    }, [payments, statusFilter]);

    const handleConfirm = (payment, status) => {
        const actionLabel = status === 'verified' ? 'memverifikasi' : 'menolak';
        if (confirm(`Yakin ingin ${actionLabel} pembayaran #${payment.id}?`)) {
            router.post(
                route('payments.confirm', payment.id),
                { status },
                { preserveScroll: true },
            );
        }
    };

    const renderStatusBadge = (status) => {
        const config = STATUS_BADGES[status] || {
            label: status,
            className: 'border-gray-300 bg-gray-50 text-gray-600',
            icon: Clock,
        };
        const Icon = config.icon;

        return (
            <span
                title={config.label}
                aria-label={config.label}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${config.className}`}
            >
                <Icon className="h-5 w-5" />
            </span>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-800">
                            {canManage
                                ? 'Manajemen Pembayaran BentoBox'
                                : 'Pembayaran & Riwayat Transaksi'}
                        </h2>
                    </div>
                    {!canManage && (
                        <Link
                            href={route('menus.index')}
                            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-red-700"
                        >
                            <ShoppingBag className="h-4 w-4" />
                            Pesan Paket Baru
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Pembayaran" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
                    {/* Tagihan Menunggu Pembayaran (Sisi Customer) */}
                    {pendingSubscriptions.length > 0 && (
                        <section>
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-extrabold text-gray-900">
                                        Tagihan Menunggu Pembayaran
                                    </h3>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                                {pendingSubscriptions.map((subscription) => {
                                    const menuName =
                                        subscription.delivery_schedules?.[0]?.menu?.name;

                                    return (
                                        <div
                                            key={subscription.id}
                                            className="flex flex-col justify-between rounded-2xl border border-red-100 bg-white p-5 shadow-sm transition hover:shadow-md"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-800 bg-white px-3 py-1 text-xs font-bold text-amber-800">
                                                        <Clock className="h-3.5 w-3.5" />
                                                        Menunggu Pembayaran
                                                    </span>
                                                    <span className="text-xs font-semibold text-gray-400">
                                                        #{subscription.id}
                                                    </span>
                                                </div>

                                                <h4 className="mt-3 text-lg font-extrabold text-gray-900">
                                                    {subscription.package_name}
                                                </h4>
                                                {menuName && (
                                                    <p className="mt-0.5 text-sm font-medium text-gray-600">
                                                        Menu: {menuName}
                                                    </p>
                                                )}

                                                <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                                                    <Calendar className="h-4 w-4 text-red-500" />
                                                    <span>
                                                        Mulai {formatTanggalIndo(subscription.start_date)}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-5 flex items-end justify-between border-t border-gray-100 pt-4">
                                                <div>
                                                    <p className="text-xs text-gray-400">
                                                        Total Tagihan
                                                    </p>
                                                    <p className="text-xl font-extrabold text-red-600">
                                                        {formatRupiah(subscription.total_price)}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setCheckoutSubscription(subscription)
                                                    }
                                                    className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-red-700"
                                                >
                                                    <CreditCard className="h-4 w-4" />
                                                    Bayar Sekarang
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {/* Riwayat Pembayaran */}
                    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex flex-col gap-4 border-b border-gray-100 p-6 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    Riwayat Pembayaran
                                </h3>
                            </div>

                            <div className="flex flex-wrap items-center gap-4">
                                {canManage && (
                                    <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50/50 px-4 py-2.5">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white">
                                            <Wallet className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                                                Pemasukan Bulan Ini ({currentMonthLabel})
                                            </p>
                                            <p className="text-lg font-extrabold text-red-600">
                                                {formatRupiah(currentMonthIncome)}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-2">
                                    {[
                                        { key: 'all', label: 'Semua' },
                                        { key: 'verified', label: 'Lunas' },
                                        { key: 'pending', label: 'Menunggu' },
                                        { key: 'rejected', label: 'Ditolak' },
                                    ].map((tab) => (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => setStatusFilter(tab.key)}
                                            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${statusFilter === tab.key
                                                ? 'border-red-600 bg-red-600 text-white shadow-sm'
                                                : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                                                }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {filteredPayments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                                    <Receipt className="h-7 w-7" />
                                </div>
                                <h4 className="mt-4 text-base font-bold text-gray-900">
                                    Belum ada riwayat pembayaran
                                </h4>
                                <p className="mt-1 max-w-md text-sm text-gray-500">
                                    {pendingSubscriptions.length > 0
                                        ? 'Klik tombol "Bayar Sekarang" pada tagihan di atas untuk menyelesaikan pembayaran.'
                                        : 'Transaksi pembayaran paket langganan akan muncul di sini.'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-100 text-left text-sm">
                                    <thead className="bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                                        <tr>
                                            <th className="px-6 py-3.5">Kode Bayar</th>
                                            {canManage && (
                                                <th className="px-6 py-3.5">Customer</th>
                                            )}
                                            <th className="px-6 py-3.5">Paket Langganan</th>
                                            <th className="px-6 py-3.5">Metode</th>
                                            <th className="px-6 py-3.5">Nominal</th>
                                            <th className="px-6 py-3.5">Waktu Bayar</th>
                                            <th className="px-6 py-3.5">Status</th>
                                            <th className="px-6 py-3.5 text-right">Invoice</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 bg-white">
                                        {filteredPayments.map((payment) => {
                                            const subscription = payment.subscription;
                                            const menuName =
                                                subscription?.delivery_schedules?.[0]?.menu?.name;

                                            return (
                                                <tr
                                                    key={payment.id}
                                                    className="transition hover:bg-gray-50/70"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <p className="font-mono text-xs font-bold text-gray-900">
                                                            {payment.payment_code ||
                                                                `#PAY-${payment.id}`}
                                                        </p>
                                                        <p className="text-[11px] text-gray-400">
                                                            Sub #{payment.subscription_id}
                                                        </p>
                                                    </td>

                                                    {canManage && (
                                                        <td className="whitespace-nowrap px-6 py-4">
                                                            <p className="font-semibold text-gray-900">
                                                                {subscription?.user?.name || '-'}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                {subscription?.user?.email || '-'}
                                                            </p>
                                                        </td>
                                                    )}

                                                    <td className="px-6 py-4">
                                                        <p className="font-bold text-gray-900">
                                                            {subscription?.package_name || '-'}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {subscription
                                                                ? `${subscription.duration_days} Hari`
                                                                : '-'}
                                                            {menuName ? ` • ${menuName}` : ''}
                                                        </p>
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <span className="inline-flex rounded-lg px-2.5 py-1 text-xs font-bold text-gray-700">
                                                            {payment.payment_method || 'QRIS'}
                                                        </span>
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 font-extrabold text-gray-900">
                                                        {formatRupiah(payment.amount)}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-600">
                                                        {formatDateTimeIndo(
                                                            payment.paid_at || payment.created_at,
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        {renderStatusBadge(payment.status)}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-right">
                                                        <div className="inline-flex items-center justify-end gap-2">
                                                            {canManage &&
                                                                payment.status === 'pending' && (
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                handleConfirm(
                                                                                    payment,
                                                                                    'verified',
                                                                                )
                                                                            }
                                                                            className="rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                                                                        >
                                                                            Konfirmasi
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                handleConfirm(
                                                                                    payment,
                                                                                    'rejected',
                                                                                )
                                                                            }
                                                                            className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-200"
                                                                        >
                                                                            Tolak
                                                                        </button>
                                                                    </>
                                                                )}

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setDetailPayment(payment)
                                                                }
                                                                title="Lihat Invoice"
                                                                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </button>
                                                        </div>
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

            <PaymentCheckoutModal
                show={Boolean(checkoutSubscription)}
                subscription={checkoutSubscription}
                onClose={() => setCheckoutSubscription(null)}
            />

            {/* Modal Detail Transaksi */}
            <Modal
                show={Boolean(detailPayment)}
                onClose={() => setDetailPayment(null)}
                maxWidth="md"
            >
                {detailPayment && (
                    <div className="p-6">
                        <div className="flex items-start justify-between border-b border-gray-100 pb-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-red-600">
                                    Bukti Transaksi BentoBox
                                </p>
                                <h3 className="mt-1 text-lg font-extrabold text-gray-900">
                                    {detailPayment.payment_code || `#PAY-${detailPayment.id}`}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDetailPayment(null)}
                                className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-gray-500">Status Pembayaran</span>
                                <div className="flex items-center gap-2">
                                    {renderStatusBadge(detailPayment.status)}
                                    <span className="font-semibold text-gray-900">
                                        {STATUS_BADGES[detailPayment.status]?.label ||
                                            detailPayment.status}
                                    </span>
                                </div>
                            </div>
                            {canManage && (
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500">Customer</span>
                                    <span className="font-semibold text-gray-900">
                                        {detailPayment.subscription?.user?.name || '-'}
                                    </span>
                                </div>
                            )}
                            <div className="flex items-center justify-between">
                                <span className="text-gray-500">Paket Langganan</span>
                                <span className="font-semibold text-gray-900">
                                    {detailPayment.subscription?.package_name || '-'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-500">Metode Pembayaran</span>
                                <span className="font-semibold text-gray-900">
                                    {detailPayment.payment_method || 'QRIS'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-500">Waktu Bayar</span>
                                <span className="font-semibold text-gray-900">
                                    {formatDateTimeIndo(
                                        detailPayment.paid_at || detailPayment.created_at,
                                    )}
                                </span>
                            </div>
                            {detailPayment.verifier && (
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500">Diverifikasi Oleh</span>
                                    <span className="font-semibold text-gray-900">
                                        {detailPayment.verifier.name}
                                    </span>
                                </div>
                            )}
                            <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                                <span className="font-bold text-gray-900">Total Nominal</span>
                                <span className="text-lg font-extrabold text-red-600">
                                    {formatRupiah(detailPayment.amount)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <SecondaryButton
                                type="button"
                                onClick={() => setDetailPayment(null)}
                            >
                                Tutup
                            </SecondaryButton>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}

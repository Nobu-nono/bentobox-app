import React, { useMemo, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { formatRupiah, formatTanggalIndo, resolveImageUrl } from '@/Utils/formatters';
import {
    Calendar,
    CheckCircle2,
    Clock,
    CreditCard,
    Package,
    Plus,
    Trash2,
    Truck,
    UtensilsCrossed,
    XCircle,
} from 'lucide-react';

const SUBSCRIPTION_STATUS = {
    active: {
        label: 'Aktif',
        className: 'border-emerald-200 bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-500/10',
        icon: CheckCircle2,
    },
    pending: {
        label: 'Menunggu Bayar',
        className: 'border-amber-200 bg-amber-50/80 text-amber-600 ring-1 ring-amber-500/10',
        icon: Clock,
    },
    completed: {
        label: 'Selesai',
        className: 'border-sky-200 bg-sky-50/80 text-sky-600 ring-1 ring-sky-500/10',
        icon: Package,
    },
    cancelled: {
        label: 'Dibatalkan',
        className: 'border-red-200 bg-red-50/80 text-red-600 ring-1 ring-red-500/10',
        icon: XCircle,
    },
};

export default function Index({ subscriptions = [], canManage = false }) {
    const [statusFilter, setStatusFilter] = useState('all');
    const [failedImages, setFailedImages] = useState({});

    const filteredSubscriptions = useMemo(() => {
        if (statusFilter === 'all') return subscriptions;
        return subscriptions.filter((sub) => sub.status === statusFilter);
    }, [subscriptions, statusFilter]);

    const handleCancelPending = (subscription) => {
        if (confirm(`Batalkan pesanan "${subscription.package_name}"?`)) {
            router.delete(route('subscriptions.destroy', subscription.id), {
                preserveScroll: true,
            });
        }
    };

    const renderStatusIcon = (status) => {
        const config = SUBSCRIPTION_STATUS[status] || {
            label: status,
            className: 'border-gray-200 bg-gray-50 text-gray-600 ring-1 ring-gray-500/10',
            icon: Clock,
        };
        const Icon = config.icon;

        return (
            <div className="group relative inline-flex justify-center">
                <span
                    aria-label={config.label}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-transform duration-150 group-hover:scale-105 ${config.className}`}
                >
                    <Icon className="h-5 w-5 stroke-[2.2]" />
                </span>
                <span className="pointer-events-none absolute right-full top-1/2 z-10 mr-2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
                    {config.label}
                </span>
            </div>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold leading-tight text-gray-800">
                        {canManage ? 'Daftar Langganan Pelanggan' : 'Langganan Saya'}
                    </h2>
                    {!canManage && (
                        <Link
                            href={route('menus.index')}
                            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-red-700"
                        >
                            <Plus className="h-4 w-4 stroke-[2.5]" />
                            Langganan Baru
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Langganan" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex flex-col gap-4 border-b border-gray-100 p-6 lg:flex-row lg:items-center lg:justify-between">
                            <h3 className="text-lg font-extrabold text-gray-900">
                                Daftar Paket Langganan
                            </h3>

                            <div className="flex flex-wrap gap-2">
                                {[
                                    { key: 'all', label: 'Semua' },
                                    { key: 'active', label: 'Aktif' },
                                    { key: 'pending', label: 'Menunggu Bayar' },
                                    { key: 'completed', label: 'Selesai' },
                                    { key: 'cancelled', label: 'Dibatalkan' },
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

                        {filteredSubscriptions.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                                    <Package className="h-7 w-7" />
                                </div>
                                <h4 className="mt-4 text-base font-bold text-gray-900">
                                    Belum ada paket langganan
                                </h4>
                                <p className="mt-1 max-w-md text-sm text-gray-500">
                                    {canManage
                                        ? 'Belum ada data langganan pada filter status ini.'
                                        : 'Pilih menu favorit Anda di Katalog Menu untuk memulai langganan harian.'}
                                </p>
                                {!canManage && (
                                    <Link
                                        href={route('menus.index')}
                                        className="mt-5 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-red-700"
                                    >
                                        Lihat Katalog Menu
                                    </Link>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
                                {filteredSubscriptions.map((sub) => {
                                    const schedules = sub.delivery_schedules || [];
                                    const firstMenu = schedules[0]?.menu;
                                    const menuImg = resolveImageUrl(firstMenu?.image_product_url);
                                    const deliveredCount = schedules.filter(
                                        (s) => s.status === 'delivered',
                                    ).length;

                                    return (
                                        <div
                                            key={sub.id}
                                            className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-xl"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex gap-4">
                                                    {menuImg && !failedImages[sub.id] ? (
                                                        <img
                                                            src={menuImg}
                                                            alt={
                                                                firstMenu?.name || sub.package_name
                                                            }
                                                            onError={() =>
                                                                setFailedImages((prev) => ({
                                                                    ...prev,
                                                                    [sub.id]: true,
                                                                }))
                                                            }
                                                            className="h-20 w-20 flex-shrink-0 rounded-xl bg-gray-100 object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-20 w-20 flex-shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 text-gray-400">
                                                            <UtensilsCrossed className="h-6 w-6" />
                                                            <span className="mt-1 text-[10px] font-medium">
                                                                No Image
                                                            </span>
                                                        </div>
                                                    )}

                                                    <div className="min-w-0">
                                                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                                            Sub #{sub.id}
                                                        </p>
                                                        <h4 className="mt-0.5 text-lg font-extrabold leading-tight text-gray-900">
                                                            {sub.package_name}
                                                        </h4>
                                                        {canManage && sub.user && (
                                                            <p className="mt-0.5 text-xs font-semibold text-gray-600">
                                                                {sub.user.name} ({sub.user.email})
                                                            </p>
                                                        )}
                                                        {firstMenu && (
                                                            <p className="mt-1 text-xs text-gray-500">
                                                                Menu: {firstMenu.name}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {renderStatusIcon(sub.status)}
                                            </div>

                                            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-3 text-xs">
                                                <div>
                                                    <span className="text-gray-400">Mulai Kirim</span>
                                                    <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-gray-800">
                                                        <Calendar className="h-3.5 w-3.5 text-red-500" />
                                                        {formatTanggalIndo(sub.start_date)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <span className="text-gray-400">Progres Kirim</span>
                                                    <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-gray-800">
                                                        <Truck className="h-3.5 w-3.5 text-emerald-600" />
                                                        {deliveredCount} / {sub.duration_days} hari
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-5 flex items-end justify-between border-t border-gray-100 pt-4">
                                                <div>
                                                    <p className="text-xs text-gray-400">
                                                        Total Paket
                                                    </p>
                                                    <p className="text-xl font-extrabold text-gray-900">
                                                        {formatRupiah(sub.total_price)}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {sub.status === 'pending' && !canManage && (
                                                        <>
                                                            <div className="group relative inline-flex">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleCancelPending(sub)
                                                                    }
                                                                    aria-label="Batalkan Pesanan"
                                                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-red-200 text-red-600 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </div>

                                                            <Link
                                                                href={route('payments.index', {
                                                                    subscription_id: sub.id,
                                                                })}
                                                                className="inline-flex h-10 items-center gap-2 rounded-full bg-red-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/40"
                                                            >
                                                                <CreditCard className="h-4 w-4" />
                                                                Bayar Sekarang
                                                            </Link>
                                                        </>
                                                    )}

                                                    {sub.status === 'active' && (
                                                        <Link
                                                            href={route('delivery-schedules.index', {
                                                                subscription_id: sub.id,
                                                            })}
                                                            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 text-xs font-bold text-gray-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                                        >
                                                            <Calendar className="h-4 w-4" />
                                                            Atur Jadwal
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

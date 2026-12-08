import React, { useMemo, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { formatRupiah, formatTanggalIndo, resolveImageUrl } from '@/Utils/formatters';
import {
    AlertTriangle,
    Calendar,
    CheckCircle2,
    ChefHat,
    Clock,
    Edit3,
    MapPin,
    PackageCheck,
    Phone,
    ShieldAlert,
    Truck,
    UtensilsCrossed,
    X,
    XCircle,
} from 'lucide-react';

const SCHEDULE_STATUS = {
    scheduled: {
        label: 'Terjadwal',
        className: 'border-sky-200 bg-white text-sky-600 ring-1 ring-sky-500/10',
        icon: Clock,
    },
    preparing: {
        label: 'Dimasak Dapur',
        className: 'border-amber-200 bg-white text-amber-600 ring-1 ring-amber-500/10',
        icon: ChefHat,
    },
    ready: {
        label: 'Siap Antar',
        className: 'border-orange-200 bg-white text-orange-600 ring-1 ring-orange-500/10',
        icon: PackageCheck,
    },
    delivered: {
        label: 'Terkirim',
        className: 'border-emerald-200 bg-white text-emerald-600 ring-1 ring-emerald-500/10',
        icon: CheckCircle2,
    },
    cancelled: {
        label: 'Dibatalkan',
        className: 'border-red-200 bg-white text-red-600 ring-1 ring-red-500/10',
        icon: XCircle,
    },
};

const formatCutoffLabel = (isoString) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function Index({
    schedules = [],
    menus = [],
    canManageKitchen = false,
    isCourier = false,
    subscriptionFilter = null,
}) {
    const [statusFilter, setStatusFilter] = useState(isCourier ? 'ready' : 'all');
    const [editingSchedule, setEditingSchedule] = useState(null);
    const [cancellingSchedule, setCancellingSchedule] = useState(null);
    const [failedImages, setFailedImages] = useState({});

    const editForm = useForm({
        menu_id: '',
        delivery_notes: '',
    });

    const cancelForm = useForm({
        reason: '',
    });

    const filteredSchedules = useMemo(() => {
        if (statusFilter === 'all') return schedules;
        return schedules.filter((s) => s.status === statusFilter);
    }, [schedules, statusFilter]);

    const openEditModal = (schedule) => {
        editForm.clearErrors();
        editForm.setData({
            menu_id: schedule.menu_id,
            delivery_notes: schedule.delivery_notes || '',
        });
        setEditingSchedule(schedule);
    };

    const submitEdit = (e) => {
        e.preventDefault();
        if (!editingSchedule) return;
        editForm.put(route('delivery-schedules.update', editingSchedule.id), {
            preserveScroll: true,
            onSuccess: () => setEditingSchedule(null),
        });
    };

    const openCancelModal = (schedule) => {
        cancelForm.clearErrors();
        cancelForm.setData({ reason: '' });
        setCancellingSchedule(schedule);
    };

    const submitCancel = (e) => {
        e.preventDefault();
        if (!cancellingSchedule) return;
        cancelForm.post(route('delivery-schedules.cancel', cancellingSchedule.id), {
            preserveScroll: true,
            onSuccess: () => setCancellingSchedule(null),
        });
    };

    const handleStatusUpdate = (schedule, newStatus) => {
        router.put(
            route('delivery-schedules.update', schedule.id),
            { status: newStatus },
            { preserveScroll: true },
        );
    };

    const isLateScheduleCancel = (schedule) =>
        Boolean(
            schedule?.is_past_cutoff ||
            ['preparing', 'ready'].includes(schedule?.status),
        );

    const renderStatusIcon = (status) => {
        const config = SCHEDULE_STATUS[status] || {
            label: status,
            className: 'border-gray-200 bg-white text-gray-600 ring-1 ring-gray-500/10',
            icon: Clock,
        };
        const Icon = config.icon;

        return (
            <span
                aria-label={config.label}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${config.className}`}
            >
                <Icon className="h-5 w-5 stroke-[2.2]" />
            </span>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold leading-tight text-gray-800">
                        {isCourier
                            ? 'Tugas Pengantaran Kurir'
                            : canManageKitchen
                                ? 'Jadwal Produksi & Pengiriman'
                                : 'Jadwal Pengiriman Harian'}
                    </h2>
                    {subscriptionFilter && (
                        <Link
                            href={route('delivery-schedules.index')}
                            className="inline-flex items-center rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-700 shadow-sm transition hover:bg-gray-50"
                        >
                            Semua Langganan
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Jadwal Pengiriman" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {!canManageKitchen && !isCourier && (
                        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
                            <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-amber-200 bg-amber-50/80 text-amber-600">
                                <Clock className="h-5 w-5" />
                            </span>
                            <div className="text-xs leading-relaxed text-gray-600">
                                <span className="font-extrabold text-gray-900">
                                    Cut-off H-1 Pukul 20.00:
                                </span>{' '}
                                Ganti menu atau skip hari gratis sebelum H-1 pukul 20.00. Pembatalan
                                lewat cut-off dikenakan denda keterlambatan 50% harga porsi.
                            </div>
                        </div>
                    )}

                    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex flex-col gap-4 border-b border-gray-100 p-6 lg:flex-row lg:items-center lg:justify-between">
                            <h3 className="text-lg font-extrabold text-gray-900">
                                Daftar Jadwal Harian
                            </h3>

                            <div className="flex flex-wrap gap-2">
                                {[
                                    { key: 'all', label: 'Semua' },
                                    { key: 'scheduled', label: 'Terjadwal' },
                                    { key: 'preparing', label: 'Dimasak' },
                                    { key: 'ready', label: 'Siap Antar' },
                                    { key: 'delivered', label: 'Terkirim' },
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

                        {filteredSchedules.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                                    <Calendar className="h-7 w-7" />
                                </div>
                                <h4 className="mt-4 text-base font-bold text-gray-900">
                                    Tidak ada jadwal pengiriman
                                </h4>
                                <p className="mt-1 max-w-md text-sm text-gray-500">
                                    Belum ada jadwal pengantaran pada filter status ini.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-100 text-left text-sm">
                                    <thead className="bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                                        <tr>
                                            <th className="px-6 py-3.5">Menu & Paket</th>
                                            {(canManageKitchen || isCourier) && (
                                                <th className="px-6 py-3.5">Customer</th>
                                            )}
                                            <th className="px-6 py-3.5">Tanggal Kirim</th>
                                            <th className="px-6 py-3.5">Catatan / Alamat</th>
                                            <th className="px-6 py-3.5 text-center">Status</th>
                                            <th className="px-6 py-3.5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 bg-white">
                                        {filteredSchedules.map((schedule) => {
                                            const menuImg = resolveImageUrl(
                                                schedule.menu?.image_product_url,
                                            );
                                            const isCustomer = !canManageKitchen && !isCourier;
                                            const canCustomerEdit =
                                                isCustomer &&
                                                schedule.status === 'scheduled' &&
                                                !schedule.is_past_cutoff;
                                            const canCustomerCancel =
                                                isCustomer &&
                                                !['delivered', 'cancelled'].includes(
                                                    schedule.status,
                                                );

                                            return (
                                                <tr
                                                    key={schedule.id}
                                                    className="transition hover:bg-gray-50/70"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            {menuImg &&
                                                                !failedImages[schedule.id] ? (
                                                                <img
                                                                    src={menuImg}
                                                                    alt={
                                                                        schedule.menu?.name ||
                                                                        'Menu'
                                                                    }
                                                                    onError={() =>
                                                                        setFailedImages((prev) => ({
                                                                            ...prev,
                                                                            [schedule.id]: true,
                                                                        }))
                                                                    }
                                                                    className="h-12 w-12 flex-shrink-0 rounded-xl bg-gray-100 object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 text-gray-400">
                                                                    <UtensilsCrossed className="h-5 w-5" />
                                                                </div>
                                                            )}
                                                            <div className="min-w-0">
                                                                <p className="font-bold text-gray-900">
                                                                    {schedule.menu?.name || '-'}
                                                                </p>
                                                                <p className="text-xs text-gray-500">
                                                                    {
                                                                        schedule.subscription
                                                                            ?.package_name
                                                                    }{' '}
                                                                    • Sub #{schedule.subscription_id}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {(canManageKitchen || isCourier) && (
                                                        <td className="whitespace-nowrap px-6 py-4">
                                                            <p className="font-semibold text-gray-900">
                                                                {schedule.subscription?.user
                                                                    ?.name || '-'}
                                                            </p>
                                                            {schedule.subscription?.user?.phone && (
                                                                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-gray-500">
                                                                    <Phone className="h-3 w-3" />
                                                                    {
                                                                        schedule.subscription.user
                                                                            .phone
                                                                    }
                                                                </p>
                                                            )}
                                                        </td>
                                                    )}

                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <p className="font-semibold text-gray-900">
                                                            {formatTanggalIndo(
                                                                schedule.delivery_date,
                                                            )}
                                                        </p>
                                                        {schedule.status === 'scheduled' && (
                                                            <p
                                                                className={`mt-0.5 text-[11px] font-semibold ${schedule.is_past_cutoff
                                                                    ? 'text-red-600'
                                                                    : 'text-emerald-600'
                                                                    }`}
                                                            >
                                                                {schedule.is_past_cutoff
                                                                    ? 'Lewat Cut-off'
                                                                    : `Cut-off: ${formatCutoffLabel(
                                                                        schedule.cutoff_at,
                                                                    )}`}
                                                            </p>
                                                        )}
                                                    </td>

                                                    <td className="max-w-xs px-6 py-4 text-xs text-gray-600">
                                                        {schedule.delivery_notes ? (
                                                            <p className="inline-flex items-start gap-1.5">
                                                                <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-red-500" />
                                                                <span>
                                                                    {schedule.delivery_notes}
                                                                </span>
                                                            </p>
                                                        ) : (
                                                            <span className="text-gray-400">-</span>
                                                        )}
                                                        {schedule.cutoff_penalty && (
                                                            <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                                                                <ShieldAlert className="h-3 w-3" />
                                                                Denda{' '}
                                                                {formatRupiah(
                                                                    schedule.cutoff_penalty
                                                                        .penalty_amount,
                                                                )}
                                                            </p>
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-center">
                                                        {renderStatusIcon(schedule.status)}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-right">
                                                        <div className="inline-flex items-center justify-end gap-2">
                                                            {canCustomerEdit && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openEditModal(schedule)
                                                                    }
                                                                    aria-label="Ganti Menu"
                                                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                                                                >
                                                                    <Edit3 className="h-4 w-4" />
                                                                </button>
                                                            )}

                                                            {canCustomerCancel && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openCancelModal(schedule)
                                                                    }
                                                                    aria-label={
                                                                        isLateScheduleCancel(
                                                                            schedule,
                                                                        )
                                                                            ? 'Batalkan (Denda)'
                                                                            : 'Skip Hari'
                                                                    }
                                                                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow-sm transition focus:outline-none focus:ring-2 ${isLateScheduleCancel(
                                                                        schedule,
                                                                    )
                                                                        ? 'border-red-200 text-red-600 hover:bg-red-50 focus:ring-red-500/30'
                                                                        : 'border-amber-200 text-amber-600 hover:bg-amber-50 focus:ring-amber-500/30'
                                                                        }`}
                                                                >
                                                                    <XCircle className="h-4 w-4" />
                                                                </button>
                                                            )}

                                                            {canManageKitchen &&
                                                                schedule.status === 'scheduled' && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleStatusUpdate(
                                                                                schedule,
                                                                                'preparing',
                                                                            )
                                                                        }
                                                                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3.5 text-xs font-bold text-amber-600 shadow-sm transition hover:bg-amber-50"
                                                                    >
                                                                        <ChefHat className="h-4 w-4" />
                                                                        Masak
                                                                    </button>
                                                                )}

                                                            {canManageKitchen &&
                                                                schedule.status === 'preparing' && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleStatusUpdate(
                                                                                schedule,
                                                                                'ready',
                                                                            )
                                                                        }
                                                                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-orange-200 bg-white px-3.5 text-xs font-bold text-orange-600 shadow-sm transition hover:bg-orange-50"
                                                                    >
                                                                        <PackageCheck className="h-4 w-4" />
                                                                        Siap Antar
                                                                    </button>
                                                                )}

                                                            {(canManageKitchen || isCourier) &&
                                                                ['ready', 'preparing', 'scheduled'].includes(
                                                                    schedule.status,
                                                                ) &&
                                                                (schedule.status === 'ready' ||
                                                                    isCourier) && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleStatusUpdate(
                                                                                schedule,
                                                                                'delivered',
                                                                            )
                                                                        }
                                                                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 text-xs font-bold text-emerald-600 shadow-sm transition hover:bg-emerald-50"
                                                                    >
                                                                        <Truck className="h-4 w-4" />
                                                                        Terkirim
                                                                    </button>
                                                                )}

                                                            {!canCustomerEdit &&
                                                                !canCustomerCancel &&
                                                                !canManageKitchen &&
                                                                !isCourier && (
                                                                    <span className="text-xs font-medium text-gray-400">
                                                                        -
                                                                    </span>
                                                                )}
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

            {/* Modal Ganti Menu */}
            <Modal
                show={Boolean(editingSchedule)}
                onClose={() => setEditingSchedule(null)}
                maxWidth="lg"
            >
                {editingSchedule && (
                    <form onSubmit={submitEdit} className="p-6">
                        <div className="flex items-start justify-between border-b border-gray-100 pb-4">
                            <div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                                    Ubah Jadwal Harian
                                </span>
                                <h3 className="mt-2 text-lg font-extrabold text-gray-900">
                                    {formatTanggalIndo(editingSchedule.delivery_date)}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingSchedule(null)}
                                className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-4">
                            <div>
                                <InputLabel value="Pilih Menu Pengganti" />
                                <div className="mt-2 grid max-h-64 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                                    {menus.map((menu) => {
                                        const active = String(editForm.data.menu_id) === String(menu.id);
                                        const imgUrl = resolveImageUrl(menu.image_product_url);

                                        return (
                                            <button
                                                key={menu.id}
                                                type="button"
                                                onClick={() => editForm.setData('menu_id', menu.id)}
                                                className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${active
                                                    ? 'border-red-600 bg-red-50/40 ring-1 ring-red-600'
                                                    : 'border-gray-200 hover:border-red-300'
                                                    }`}
                                            >
                                                {imgUrl ? (
                                                    <img
                                                        src={imgUrl}
                                                        alt={menu.name}
                                                        className="h-12 w-12 flex-shrink-0 rounded-lg bg-gray-100 object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                                                        <UtensilsCrossed className="h-5 w-5" />
                                                    </div>
                                                )}
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-bold text-gray-900">
                                                        {menu.name}
                                                    </p>
                                                    <p className="text-xs font-semibold text-red-600">
                                                        {formatRupiah(
                                                            Number(menu.discount_price) > 0
                                                                ? menu.discount_price
                                                                : menu.price,
                                                        )}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                                <InputError message={editForm.errors.menu_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="delivery_notes_edit"
                                    value="Alamat / Catatan Pengiriman"
                                />
                                <textarea
                                    id="delivery_notes_edit"
                                    rows="3"
                                    value={editForm.data.delivery_notes}
                                    onChange={(e) =>
                                        editForm.setData('delivery_notes', e.target.value)
                                    }
                                    className="mt-1 block w-full resize-none rounded-md border-gray-300 text-sm shadow-sm focus:border-red-500 focus:ring-red-500"
                                />
                                <InputError
                                    message={editForm.errors.delivery_notes}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <SecondaryButton
                                type="button"
                                onClick={() => setEditingSchedule(null)}
                            >
                                Batal
                            </SecondaryButton>
                            <PrimaryButton
                                disabled={editForm.processing}
                                className="bg-red-600 hover:bg-red-700 focus:bg-red-700"
                            >
                                {editForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </PrimaryButton>
                        </div>
                    </form>
                )}
            </Modal>

            {/* Modal Konfirmasi Pembatalan / Skip Day */}
            <Modal
                show={Boolean(cancellingSchedule)}
                onClose={() => setCancellingSchedule(null)}
                maxWidth="md"
            >
                {cancellingSchedule && (
                    <form onSubmit={submitCancel} className="p-6">
                        <div className="flex items-start gap-3 border-b border-gray-100 pb-4">
                            <div
                                className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border ${isLateScheduleCancel(cancellingSchedule)
                                    ? 'border-red-200 bg-red-50 text-red-600'
                                    : 'border-amber-200 bg-amber-50 text-amber-600'
                                    }`}
                            >
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    {isLateScheduleCancel(cancellingSchedule)
                                        ? 'Pembatalan Lewat Cut-off'
                                        : 'Konfirmasi Skip Hari'}
                                </h3>
                                <p className="mt-0.5 text-sm text-gray-500">
                                    {formatTanggalIndo(cancellingSchedule.delivery_date)} •{' '}
                                    {cancellingSchedule.menu?.name}
                                </p>
                            </div>
                        </div>

                        {isLateScheduleCancel(cancellingSchedule) ? (
                            <div className="mt-4 rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs leading-relaxed text-red-800">
                                Waktu sudah melewati cut-off H-1 pukul 20.00 atau pesanan sedang
                                diproses. Pembatalan akan mencatat denda sebesar{' '}
                                <span className="font-extrabold">
                                    {formatRupiah(cancellingSchedule.estimated_penalty)}
                                </span>
                                .
                            </div>
                        ) : (
                            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-emerald-800">
                                Masih sebelum batas cut-off H-1 pukul 20.00. Pembatalan jadwal ini
                                gratis tanpa denda.
                            </div>
                        )}

                        <div className="mt-4">
                            <InputLabel htmlFor="cancel_reason" value="Alasan Pembatalan (Opsional)" />
                            <textarea
                                id="cancel_reason"
                                rows="2"
                                value={cancelForm.data.reason}
                                onChange={(e) => cancelForm.setData('reason', e.target.value)}
                                placeholder="Misal: Ada kegiatan di luar kampus / dinas luar kota"
                                className="mt-1 block w-full resize-none rounded-md border-gray-300 text-sm shadow-sm focus:border-red-500 focus:ring-red-500"
                            />
                            <InputError message={cancelForm.errors.reason} className="mt-1" />
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <SecondaryButton
                                type="button"
                                onClick={() => setCancellingSchedule(null)}
                            >
                                Kembali
                            </SecondaryButton>
                            <PrimaryButton
                                disabled={cancelForm.processing}
                                className="bg-red-600 hover:bg-red-700 focus:bg-red-700"
                            >
                                {cancelForm.processing
                                    ? 'Memproses...'
                                    : isLateScheduleCancel(cancellingSchedule)
                                        ? 'Batalkan & Catat Denda'
                                        : 'Ya, Skip Jadwal'}
                            </PrimaryButton>
                        </div>
                    </form>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}

import React, { useMemo, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { formatRupiah, formatTanggalIndo } from '@/Utils/formatters';
import { CheckCircle2, Clock, CreditCard, ShieldAlert } from 'lucide-react';

export default function Index({ penalties = [], canManage = false }) {
    const [filter, setFilter] = useState('all');

    const filteredPenalties = useMemo(() => {
        if (filter === 'unsettled') return penalties.filter((p) => !p.is_settled);
        if (filter === 'settled') return penalties.filter((p) => Boolean(p.is_settled));
        return penalties;
    }, [penalties, filter]);

    const handleSettle = (penalty) => {
        const message = canManage
            ? `Tandai denda #${penalty.id} (${formatRupiah(penalty.penalty_amount)}) sebagai lunas?`
            : `Simulasikan pelunasan denda sebesar ${formatRupiah(penalty.penalty_amount)}?`;

        if (confirm(message)) {
            router.put(
                route('cutoff-penalties.update', penalty.id),
                { is_settled: true },
                { preserveScroll: true },
            );
        }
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
                                                                onClick={() => handleSettle(penalty)}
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
        </AuthenticatedLayout>
    );
}

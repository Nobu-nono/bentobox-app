import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Calendar,
    Clock,
    CreditCard,
    Package,
    ShieldAlert,
    Truck,
    Utensils,
} from 'lucide-react';

export default function Dashboard({ stats = {} }) {
    const user = usePage().props.auth.user;
    const isAdmin = ['admin', 'manager'].includes(user?.role);
    const isCourier = user?.role === 'courier';

    const cards = isAdmin
        ? [
              {
                  title: 'Total Menu Bento',
                  value: stats.menusCount ?? 0,
                  href: route('menus.index'),
                  cta: 'Kelola Menu',
                  icon: Utensils,
                  accent: 'border-red-200 bg-red-50/80 text-red-600',
              },
              {
                  title: 'Langganan Aktif',
                  value: stats.activeSubscriptions ?? 0,
                  href: route('subscriptions.index'),
                  cta: 'Lihat Langganan',
                  icon: Package,
                  accent: 'border-emerald-200 bg-emerald-50/80 text-emerald-600',
              },
              {
                  title: 'Pengiriman Hari Ini',
                  value: stats.todayDeliveries ?? 0,
                  href: route('delivery-schedules.index'),
                  cta: 'Antrean Dapur',
                  icon: Truck,
                  accent: 'border-sky-200 bg-sky-50/80 text-sky-600',
              },
              {
                  title: 'Denda Belum Lunas',
                  value: stats.unsettledPenalties ?? 0,
                  href: route('cutoff-penalties.index'),
                  cta: 'Log Denda',
                  icon: ShieldAlert,
                  accent: 'border-amber-200 bg-amber-50/80 text-amber-600',
              },
          ]
        : isCourier
          ? [
                {
                    title: 'Siap Diantar',
                    value: stats.readyDeliveries ?? 0,
                    href: route('delivery-schedules.index'),
                    cta: 'Buka Pengiriman',
                    icon: Truck,
                    accent: 'border-orange-200 bg-orange-50/80 text-orange-600',
                },
                {
                    title: 'Jadwal Hari Ini',
                    value: stats.todayDeliveries ?? 0,
                    href: route('delivery-schedules.index'),
                    cta: 'Lihat Daftar',
                    icon: Calendar,
                    accent: 'border-amber-200 bg-amber-50/80 text-amber-600',
                },
                {
                    title: 'Total Terkirim',
                    value: stats.deliveredTotal ?? 0,
                    href: route('delivery-schedules.index'),
                    cta: 'Riwayat Antar',
                    icon: Package,
                    accent: 'border-emerald-200 bg-emerald-50/80 text-emerald-600',
                },
            ]
          : [
                {
                    title: 'Langganan Aktif',
                    value: stats.activeSubscriptions ?? 0,
                    href: route('subscriptions.index'),
                    cta: 'Lihat Paket',
                    icon: Package,
                    accent: 'border-emerald-200 bg-emerald-50/80 text-emerald-600',
                },
                {
                    title: 'Menunggu Pembayaran',
                    value: stats.pendingPayments ?? 0,
                    href: route('payments.index'),
                    cta: 'Bayar Sekarang',
                    icon: CreditCard,
                    accent: 'border-red-200 bg-red-50/80 text-red-600',
                },
                {
                    title: 'Jadwal Mendatang',
                    value: stats.upcomingDeliveries ?? 0,
                    href: route('delivery-schedules.index'),
                    cta: 'Atur Jadwal',
                    icon: Calendar,
                    accent: 'border-sky-200 bg-sky-50/80 text-sky-600',
                },
                {
                    title: 'Denda Cut-off',
                    value: stats.unsettledPenalties ?? 0,
                    href: route('cutoff-penalties.index'),
                    cta: 'Cek Denda',
                    icon: ShieldAlert,
                    accent: 'border-amber-200 bg-amber-50/80 text-amber-600',
                },
            ];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold leading-tight text-gray-800">
                        Selamat datang, {user?.name}
                    </h2>
                    {!isCourier && (
                        <Link
                            href={route('menus.index')}
                            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-red-700"
                        >
                            <Utensils className="h-4 w-4" />
                            Lihat Menu
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {!isCourier && (
                        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-red-200 bg-red-50/80 text-red-600">
                                <Clock className="h-5 w-5" />
                            </span>
                            <div>
                                <h3 className="text-sm font-extrabold text-gray-900">
                                    Cut-off Harian: H-1 Pukul 20.00
                                </h3>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    Perubahan menu atau skip day bebas biaya sebelum H-1 pukul
                                    20.00.
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {cards.map((card) => {
                            const Icon = card.icon;
                            return (
                                <Link
                                    key={card.title}
                                    href={card.href}
                                    className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-red-200 hover:shadow-xl"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                            {card.title}
                                        </span>
                                        <span
                                            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${card.accent}`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </span>
                                    </div>
                                    <p className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900">
                                        {card.value}
                                    </p>
                                    <span className="mt-3 text-xs font-bold text-red-600">
                                        {card.cta} →
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

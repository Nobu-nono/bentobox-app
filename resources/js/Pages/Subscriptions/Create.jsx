import React, { useMemo, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { formatRupiah, resolveImageUrl } from '@/Utils/formatters';
import { Calendar, CheckCircle2, ArrowLeft, UtensilsCrossed } from 'lucide-react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import DatePickerCalendar from '@/Components/DatePickerCalendar';
import PrimaryButton from '@/Components/PrimaryButton';

const PACKAGES = [
    { days: 5, label: 'Paket 5 Hari (1 Minggu Kerja)', tag: 'Coba Hemat' },
    { days: 10, label: 'Paket 10 Hari (2 Minggu)', tag: 'Favorit' },
    { days: 20, label: 'Paket 20 Hari (1 Bulan)', tag: 'Paling Rutin' },
];

export default function Create({ auth, menus = [], selectedMenuId = null }) {
    const [failedImages, setFailedImages] = useState({});
    const defaultMenu =
        menus.find((m) => String(m.id) === String(selectedMenuId)) || menus[0] || null;
    const tomorrow = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }, []);

    const { data, setData, post, processing, errors } = useForm({
        menu_id: defaultMenu ? defaultMenu.id : '',
        package_name: PACKAGES[0].label,
        duration_days: PACKAGES[0].days,
        start_date: tomorrow,
        delivery_notes: '',
    });

    const activeMenu = useMemo(
        () => menus.find((m) => String(m.id) === String(data.menu_id)) || null,
        [menus, data.menu_id]
    );

    const unitPrice = activeMenu
        ? Number(activeMenu.discount_price) > 0
            ? Number(activeMenu.discount_price)
            : Number(activeMenu.price)
        : 0;

    const totalPrice = unitPrice * Number(data.duration_days || 0);

    const endDatePreview = useMemo(() => {
        if (!data.start_date || !data.duration_days) return '-';
        const start = new Date(data.start_date);
        start.setDate(start.getDate() + Number(data.duration_days) - 1);
        return start.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    }, [data.start_date, data.duration_days]);

    const handleSelectPackage = (pkg) => {
        setData((prev) => ({
            ...prev,
            duration_days: pkg.days,
            package_name: pkg.label,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('subscriptions.store'));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <Link
                        href={route('menus.index')}
                        className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <h2 className="text-xl font-bold leading-tight text-gray-800">
                        Mulai Langganan BentoBox
                    </h2>
                </div>
            }
        >
            <Head title="Buat Langganan" />

            <div className="    py-10">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    1. Pilih Menu Bento Utama
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Pilih menu utama yang akan dikirimkan setiap hari selama masa langganan.
                                </p>

                                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {menus.map((menu) => {
                                        const isSelected = String(data.menu_id) === String(menu.id);
                                        const price =
                                            Number(menu.discount_price) > 0
                                                ? menu.discount_price
                                                : menu.price;
                                        const imageUrl = resolveImageUrl(menu.image_product_url);

                                        return (
                                            <button
                                                type="button"
                                                key={menu.id}
                                                onClick={() => setData('menu_id', menu.id)}
                                                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${isSelected
                                                    ? 'border-red-600 bg-red-50/40 ring-1 ring-red-600'
                                                    : 'border-gray-200 hover:border-red-300'
                                                    }`}
                                            >
                                                {imageUrl && !failedImages[menu.id] ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={menu.name}
                                                        onError={() =>
                                                            setFailedImages((prev) => ({
                                                                ...prev,
                                                                [menu.id]: true,
                                                            }))
                                                        }
                                                        className="h-14 w-14 flex-shrink-0 rounded-lg bg-gray-100 object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                                                        <UtensilsCrossed className="h-5 w-5" />
                                                    </div>
                                                )}
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate font-bold text-gray-900">
                                                        {menu.name}
                                                    </p>
                                                    <p className="text-sm font-semibold text-red-600">
                                                        {formatRupiah(price)} / box
                                                    </p>
                                                </div>
                                                {isSelected && (
                                                    <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-red-600" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                                <InputError message={errors.menu_id} className="mt-2" />
                            </div>

                            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    2. Pilih Durasi Langganan
                                </h3>
                                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    {PACKAGES.map((pkg) => {
                                        const active = Number(data.duration_days) === pkg.days;
                                        return (
                                            <button
                                                type="button"
                                                key={pkg.days}
                                                onClick={() => handleSelectPackage(pkg)}
                                                className={`rounded-xl border p-4 text-left transition ${active
                                                    ? 'border-red-600 bg-red-50/40 ring-1 ring-red-600'
                                                    : 'border-gray-200 hover:border-red-300'
                                                    }`}
                                            >
                                                <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                                                    {pkg.tag}
                                                </span>
                                                <p className="mt-2 text-xl font-extrabold text-gray-900">
                                                    {pkg.days} Hari
                                                </p>
                                                <p className="mt-0.5 text-xs text-gray-500">
                                                    {pkg.label}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                                <InputError message={errors.duration_days} className="mt-2" />
                            </div>

                            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    3. Jadwal & Catatan Pengiriman
                                </h3>
                                <div className="mt-4 space-y-4">
                                    <div>
                                        <InputLabel htmlFor="start_date" value="Tanggal Mulai Kirim" />
                                        <DatePickerCalendar
                                            id="start_date"
                                            value={data.start_date}
                                            minDate={tomorrow}
                                            durationDays={data.duration_days}
                                            onChange={(nextDate) => setData('start_date', nextDate)}
                                        />
                                        <InputError message={errors.start_date} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="delivery_notes"
                                            value="Alamat / Catatan Pengiriman (Opsional)"
                                        />
                                        <textarea
                                            id="delivery_notes"
                                            rows="3"
                                            value={data.delivery_notes}
                                            onChange={(e) =>
                                                setData('delivery_notes', e.target.value)
                                            }
                                            placeholder="Contoh: Kirim jam 11.30 siang ke Gedung D4 PENS, titip di pos satpam / tanpa sambal."
                                            className="mt-1 block w-full resize-none rounded-md border-gray-300 text-sm shadow-sm focus:border-red-500 focus:ring-red-500"
                                        />
                                        <InputError
                                            message={errors.delivery_notes}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1">
                            <div className="sticky top-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    Ringkasan Paket
                                </h3>

                                <div className="mt-4 space-y-3 border-b border-gray-100 pb-4 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Menu</span>
                                        <span className="font-semibold text-gray-900">
                                            {activeMenu ? activeMenu.name : '-'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Paket</span>
                                        <span className="font-semibold text-gray-900">
                                            {data.duration_days} Hari
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Harga / Box</span>
                                        <span className="font-semibold text-gray-900">
                                            {formatRupiah(unitPrice)}
                                        </span>
                                    </div>
                                    <div className="flex items-start justify-between gap-2">
                                        <span className="text-gray-500">Periode</span>
                                        <span className="text-right font-semibold text-gray-900">
                                            {data.start_date} s/d {endDatePreview}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between">
                                    <span className="text-base font-bold text-gray-900">
                                        Total Bayar
                                    </span>
                                    <span className="text-2xl font-extrabold text-red-600">
                                        {formatRupiah(totalPrice)}
                                    </span>
                                </div>

                                <PrimaryButton
                                    disabled={processing || !activeMenu}
                                    className="mt-6 flex w-full justify-center rounded-full bg-red-600 py-3 text-sm font-bold hover:bg-red-700 focus:bg-red-700 active:bg-red-800"
                                >
                                    {processing ? 'Memproses...' : 'Konfirmasi Langganan'}
                                </PrimaryButton>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
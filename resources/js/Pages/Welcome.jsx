import ApplicationLogo from '@/Components/ApplicationLogo';
import { Head, Link } from '@inertiajs/react';
import { Calendar, Clock, ShieldCheck, Truck, Utensils } from 'lucide-react';

export default function Welcome({ auth }) {
    const highlights = [
        {
            icon: Utensils,
            title: 'Menu Variatif Harian',
            description:
                'Pilih paket 5, 10, atau 20 hari dengan beragam pilihan lauk bergizi dan promo hemat.',
        },
        {
            icon: Clock,
            title: 'Aturan Cut-off H-1 20.00',
            description:
                'Bebas ganti menu atau skip hari tanpa biaya sebelum pukul 20.00 sehari sebelumnya.',
        },
        {
            icon: Truck,
            title: 'Pantau Pengiriman Real-time',
            description:
                'Lacak status mulai dari jadwal dapur, siap antar, hingga diterima oleh kurir.',
        },
    ];

    return (
        <>
            <Head title="BentoBox — Katering Harian & Meal Prep" />

            <div className="min-h-screen bg-stone-50 text-stone-800 selection:bg-red-600 selection:text-white">
                {/* Navbar */}
                <header className="border-b border-stone-200 bg-white">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                        <Link href="/" className="flex items-center gap-2.5">
                            <ApplicationLogo className="h-9 w-9 fill-current text-red-600" />
                            <span className="text-xl font-extrabold tracking-tight text-stone-900">
                                Bento<span className="text-red-600">Box</span>
                            </span>
                        </Link>

                        <nav className="flex items-center gap-3">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex h-10 items-center rounded-full bg-red-600 px-5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-red-700"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="inline-flex h-10 items-center rounded-full border border-stone-300 bg-white px-5 text-xs font-bold uppercase tracking-wider text-stone-700 transition hover:bg-stone-100"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="inline-flex h-10 items-center rounded-full bg-red-600 px-5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-red-700"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero */}
                <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
                    <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm sm:p-12">
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1 text-xs font-bold text-red-600">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Sistem Katering Harian &amp; Meal Prep
                            </span>

                            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
                                Langganan Makan Siang Praktis dengan Jadwal{' '}
                                <span className="text-red-600">Fleksibel</span>
                            </h1>

                            <p className="mt-4 text-base leading-relaxed text-stone-600">
                                Atur paket makan siang untuk mahasiswa dan pekerja kantoran secara
                                terstruktur. Pesan paket multi-hari, bayar instan, dan ubah menu
                                harian sebelum batas cut-off H-1 pukul 20.00.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                {auth.user ? (
                                    <Link
                                        href={route('menus.index')}
                                        className="inline-flex h-11 items-center gap-2 rounded-full bg-red-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                                    >
                                        <Utensils className="h-4 w-4" />
                                        Lihat Katalog Menu
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={route('register')}
                                            className="inline-flex h-11 items-center gap-2 rounded-full bg-red-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                                        >
                                            Mulai Langganan
                                        </Link>
                                        <Link
                                            href={route('login')}
                                            className="inline-flex h-11 items-center gap-2 rounded-full border border-stone-300 bg-white px-6 text-sm font-bold text-stone-700 transition hover:bg-stone-50"
                                        >
                                            <Calendar className="h-4 w-4 text-red-600" />
                                            Masuk ke Akun
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-stone-100 pt-10 md:grid-cols-3">
                            {highlights.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.title}
                                        className="rounded-2xl border border-stone-200 bg-stone-50/70 p-5"
                                    >
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <h2 className="mt-4 text-base font-extrabold text-stone-900">
                                            {item.title}
                                        </h2>
                                        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                                            {item.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}

import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-stone-50 pt-6 sm:justify-center sm:pt-0">
            <div>
                <Link href="/" className="flex flex-col items-center gap-2">
                    <ApplicationLogo className="h-16 w-16 fill-current text-red-600" />
                    <span className="text-xl font-extrabold tracking-tight text-stone-900">
                        Bento<span className="text-red-600">Box</span>
                    </span>
                </Link>
            </div>

            <div className="mt-6 w-full overflow-hidden rounded-2xl border border-stone-200 bg-white px-6 py-6 shadow-sm sm:max-w-md">
                {children}
            </div>
        </div>
    );
}

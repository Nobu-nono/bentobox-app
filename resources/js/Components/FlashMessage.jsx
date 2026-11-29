import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';

export default function FlashMessage() {
    const { flash } = usePage().props;
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setVisible(true);
            const timer = setTimeout(() => setVisible(false), 3500);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    if (!visible || (!flash?.success && !flash?.error)) return null;

    const isSuccess = Boolean(flash?.success);

    return (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
            <div
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium shadow-sm ${
                    isSuccess
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border border-red-200 bg-red-50 text-red-800'
                }`}
            >
                <span>{flash.success || flash.error}</span>
                <button
                    onClick={() => setVisible(false)}
                    className="ml-4 text-xs font-bold opacity-70 hover:opacity-100"
                >
                    ✕
                </button>
            </div>
        </div>
    );
}
import React, {useState} from 'react';
import { formatRupiah } from '@/Utils/formatters';
import { Plus, Pencil, Trash2, Utensils, UtensilsCrossed } from 'lucide-react';


export default function MenuCard({ menu, canManage = false, onEdit, onDelete, onSelect }) {
    const [imgError, setImgError] = useState(false);

    return (
        <div className="relative flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-2xl">
            <div className="flex gap-4">
                {menu.image_product_url && ! imgError ? (
                    <img
                        src={menu.image_product_url}
                        alt={menu.name}
                        onError={() => setImgError(true)}
                        className="h-24 w-24 flex-shrink-0 rounded-xl bg-gray-100 object-cover"
                    />
                ) : (
                    <div className="flex h-24 w-24 flex-shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 text-gray-400">
                        <UtensilsCrossed className="h-7 w-7" />
                        <span className="mt-1 text-[10px] font-medium">No Image</span>
                    </div>
                )}
                <div className="flex-1">
                    <h3 className="text-2xl font-extrabold leading-tight tracking-tight text-gray-900">{menu.name}</h3>
                    <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-gray-500">
                        {menu.description}
                    </p>
                </div>
            </div>

            <div className="mt-5 flex items-end justify-between pt-2">
                <div>
                    {menu.badge_text && (
                        <div className="relative -left-7 my-2 inline-flex items-center gap-2 rounded-r-full bg-gray-100 py-1.5 pl-5 pr-4 text-xs font-medium text-gray-700 shadow-sm">
                            {/* Segitiga lipatan di pojok kiri bawah pita */}
                            <span className="absolute top-7 left-0 h-0 w-0 border-b-[8px] border-r-[8px] border-b-transparent border-r-gray-400" />
                            <Utensils className="h-3.5 w-3.5 text-red-600" />
                            
                            <span>{menu.badge_text}</span>
                        </div>
                    )}

                    {Number(menu.discount_price) > 0 ? (
                        <div>
                            <p className="text-sm text-gray-400 line-through">
                                {formatRupiah(menu.price)}
                            </p>
                            <p className="text-xl font-extrabold text-gray-900">
                                {formatRupiah(menu.discount_price)}
                            </p>
                        </div>
                    ) : (
                        <p className="text-lg font-extrabold text-gray-900">
                            {formatRupiah(menu.price)}
                        </p>
                    )}
                </div>

                {canManage ? (
                    <div className="flex gap-2">
                        <button
                            onClick={() => onEdit(menu)}
                            className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-200"
                        >
                            <Pencil className="h-4 w-4 stroke-[2.5]"/>
                        </button>
                        <button
                            onClick={() => onDelete(menu)}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-200"
                        >
                            <Trash2 className="h-4 w-4 stroke-[2.5]" />
                        </button>
                    </div>
                ) : (
                    onSelect && (
                        <button
                            onClick={() => onSelect(menu)}
                            title="Pilih menu"
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-xl font-bold text-white shadow-sm transition hover:bg-red-700"
                        >
                            <Plus className="h-6 w-6 stroke-[3]" />
                            
                        </button>
                    )
                )}
            </div>
        </div>
    );
}
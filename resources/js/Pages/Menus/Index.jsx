import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import MenuCard from '@/Components/MenuCard';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Head, useForm, router } from '@inertiajs/react';
import { Plus, ExternalLink } from 'lucide-react';

export default function Index({ menus, canManage }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMenu, setEditingMenu] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [fileName, setFileName] = useState('');

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        _method: 'POST',
        name: '',
        description: '',
        price: '',
        discount_price: '',
        badge_text: '',
        image: null,
        is_available: true,
    });

    const resolveImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http') || path.startsWith('/assets/') || path.startsWith('/storage/')) {
            return path;
        }
        return `/storage/${path}`;
    };

    const openCreateModal = () => {
        setEditingMenu(null);
        setPreviewUrl(null);
        setFileName('');
        clearErrors();
        setData({
            _method: 'POST',
            name: '',
            description: '',
            price: '',
            discount_price: '',
            badge_text: '',
            image: null,
            is_available: true,
        });
        setIsModalOpen(true);
    };

    const openEditModal = (menu) => {
        setEditingMenu(menu);
        const resolved = resolveImageUrl(menu.image_product_url);
        setPreviewUrl(resolved);
        setFileName(menu.image_product_url ? menu.image_product_url.split('/').pop() : '');
        clearErrors();
        setData({
            _method: 'PUT',
            name: menu.name,
            description: menu.description || '',
            price: menu.price,
            discount_price: menu.discount_price || '',
            badge_text: menu.badge_text || '',
            image: null,
            is_available: Boolean(menu.is_available),
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingMenu(null);
        setPreviewUrl(null);
        setFileName('');
        reset();
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setData('image', file || null);
        if (file) {
            setPreviewUrl(URL.createObjectURL(file));
            setFileName(file.name);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingMenu) {
            post(route('menus.update', editingMenu.id), {
                forceFormData: true,
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('menus.store'), {
                forceFormData: true,
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (menu) => {
        if (confirm(`Yakin ingin menghapus menu "${menu.name}"?`)) {
            router.delete(route('menus.destroy', menu.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold leading-tight text-gray-800">
                        Katalog Menu BentoBox
                    </h2>
                    {canManage && (
                        <PrimaryButton onClick={openCreateModal}>
                            <Plus className="mr-2 h-4 w-4 stroke-[2.5]" />
                            Tambah Menu Baru
                        </PrimaryButton>
                    )}
                </div>
            }
        >
            <Head title="Katalog Menu" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {menus.map((menu) => (
                            <MenuCard
                                key={menu.id}
                                menu={{
                                    ...menu,
                                    image_product_url: resolveImageUrl(menu.image_product_url),
                                }}
                                canManage={canManage}
                                onEdit={() => openEditModal(menu)}
                                onDelete={handleDelete}
                                onSelect={() => router.visit(route('subscriptions.create'))}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <Modal show={isModalOpen} onClose={closeModal}>
                <form onSubmit={handleSubmit} className="p-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {editingMenu ? 'Edit Menu Bento' : 'Tambah Menu Bento Baru'}
                    </h2>

                    <div className="mt-4 space-y-4">
                        <div>
                            <InputLabel htmlFor="name" value="Nama Menu" />
                            <TextInput
                                id="name"
                                className="mt-1 block w-full"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                            />
                            <InputError message={errors.name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="description" value="Deskripsi Lauk & Komposisi" />
                            <textarea
                                id="description"
                                rows="3"
                                className="mt-1 block w-full resize-none rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                            />
                            <InputError message={errors.description} className="mt-1" />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="price" value="Harga Normal (Rp)" />
                                <TextInput
                                    id="price"
                                    type="number"
                                    className="mt-1 block w-full"
                                    value={data.price}
                                    onChange={(e) => setData('price', e.target.value)}
                                    required
                                    min="0"
                                />
                                <InputError message={errors.price} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel htmlFor="discount_price" value="Harga Promo (Opsional)" />
                                <TextInput
                                    id="discount_price"
                                    type="number"
                                    className="mt-1 block w-full"
                                    value={data.discount_price}
                                    onChange={(e) => setData('discount_price', e.target.value)}
                                    min="0"
                                />
                                <InputError message={errors.discount_price} className="mt-1" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="badge_text" value="Label Badge (Opsional)" />
                            <TextInput
                                id="badge_text"
                                placeholder="Misal: Customizable / Best Seller"
                                className="mt-1 block w-full"
                                value={data.badge_text}
                                onChange={(e) => setData('badge_text', e.target.value)}
                            />
                            <InputError message={errors.badge_text} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="image"
                                value={editingMenu ? 'Foto Menu (Kosongkan jika tidak diganti)' : 'Foto Menu'}
                            />

                            {/* Baris 1: Input File Compact Seukuran TextInput */}
                            <input
                                id="image"
                                type="file"
                                accept="image/jpeg,image/png,image/jpg,image/webp"
                                className="mt-1 block w-full cursor-pointer rounded-md border border-gray-300 bg-white p-1.5 text-sm text-gray-600 shadow-sm transition hover:border-indigo-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                                onChange={handleImageChange}
                                required={!editingMenu}
                            />

                            {/* Baris 2: Preview Muncul Hanya Jika Ada Gambar */}
                            {previewUrl && (
                                <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-2">
                                    <img
                                        src={previewUrl}
                                        alt="Preview Menu"
                                        className="h-14 w-20 shrink-0 rounded-md border border-gray-200 object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        {fileName && (
                                            <a
                                                href={previewUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex max-w-full items-center gap-1 text-xs font-semibold text-gray-800 underline decoration-indigo-400 hover:text-indigo-600"
                                                title="Buka gambar ukuran penuh di tab baru"
                                            >
                                                <span className="truncate">{fileName}</span>
                                                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                            </a>
                                        )}
                                        <p className="mt-0.5 text-xs text-gray-500">
                                            Klik link di atas untuk lihat ukuran penuh
                                        </p>
                                    </div>
                                </div>
                            )}

                            <InputError message={errors.image} className="mt-1" />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton type="button" onClick={closeModal}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {editingMenu ? 'Simpan Perubahan' : 'Simpan Menu'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
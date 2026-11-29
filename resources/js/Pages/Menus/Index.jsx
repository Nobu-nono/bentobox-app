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
import {Plus} from 'lucide-react';

export default function Index({ menus, canManage }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMenu, setEditingMenu] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        description: '',
        price: '',
        discount_price: '',
        badge_text: '',
        image_product_url: '',
        is_available: true,
    });

    const openCreateModal = () => {
        setEditingMenu(null);
        clearErrors();
        reset();
        setIsModalOpen(true);
    };

    const openEditModal = (menu) => {
        setEditingMenu(menu);
        clearErrors();
        setData({
            name: menu.name,
            description: menu.description || '',
            price: menu.price,
            discount_price: menu.discount_price || '',
            badge_text: menu.badge_text || '',
            image_product_url: menu.image_product_url || '',
            is_available: Boolean(menu.is_available),
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingMenu(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingMenu) {
            put(route('menus.update', editingMenu.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('menus.store'), {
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
                            <Plus className="h-4 w-4 mr-2 stroke-[2.5]" />
                            Tambah Menu Baru
                        </PrimaryButton>
                    )}
                </div>
            }
        >
            <Head title="Katalog Menu" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {/* Daftar Kartu Menu memakai komponen reusable MenuCard */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {menus.map((menu) => (
                            <MenuCard
                                key={menu.id}
                                menu={menu}
                                canManage={canManage}
                                onEdit={openEditModal}
                                onDelete={handleDelete}
                                onSelect={() => router.visit(route('subscriptions.create'))}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Modal Form Tambah & Edit Menu (Khusus Admin) */}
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
                                    min ="0"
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

                        <div className="grid grid-cols-2 gap-3">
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
                                <InputLabel htmlFor="image_product_url" value="URL Gambar (Opsional)" />
                                <TextInput
                                    id="image_product_url"
                                    type="url"
                                    placeholder="https://..."
                                    className="mt-1 block w-full"
                                    value={data.image_product_url}
                                    onChange={(e) => setData('image_product_url', e.target.value)}
                                />
                                <InputError message={errors.image_product_url} className="mt-1" />
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {editingMenu ? 'Simpan Perubahan' : 'Simpan Menu'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
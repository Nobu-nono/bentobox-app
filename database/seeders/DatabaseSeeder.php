<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Menu;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::create([
            'name' => 'Admin BentoBox',
            'email' => 'adminbentobox@gmail.com',
            'password' => Hash::make('adminbentobox123'),
            'role' => 'admin',
            'phone' => '081234567890',
        ]);

        User::create([
            'name' => 'Kurir BentoBox',
            'email' => 'kurirbentobox@gmail.com',
            'password' => Hash::make('kurirbentobox123'),
            'role' => 'courier',
            'phone' => '081234567891',
        ]);

        User::create([
            'name' => 'Customer BentoBox',
            'email' => 'customerbentobox@gmail.com',
            'password' => Hash::make('customerbentobox123'),
            'role' => 'customer',
            'phone' => '081234567892',
        ]);

        Menu::insert([
            [
                'name' => 'Chicken Teriyaki Bento',
                'description' => 'Ayam panggang saus teriyaki + Nasi putih hangat + Salad kol wijen sangrai',
                'price' => 35000,
                'discount_price' => 28000,
                'badge_text' => 'Promo Hemat',
                'image_product_url' => '/assets/Images/Menus/chicken-teriyaki-bento.jpg',
                'is_available' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Beef Yakiniku Bento',
                'description' => 'Irisan daging sapi yakiniku + Nasi merah + Brokoli rebus & telur setengah matang',
                'price' => 45000,
                'discount_price' => null,
                'badge_text' => 'Promo Hemat',
                'image_product_url' => '/assets/Images/Menus/beef-yakiniku-bento.jpg',
                'is_available' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Chicken Katsu Curry Box',
                'description' => 'Chicken katsu renyah + Saus kari Jepang + Kentang & wortel + Nasi pulen',
                'price' => 38000,
                'discount_price' => null,
                'badge_text' => 'Promo Hemat',
                'image_product_url' => '/assets/Images/Menus/chicken-katsu-curry-box.jpg',
                'is_available' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Salmon Teriyaki Bento',
                'description' => 'Fillet salmon panggang saus teriyaki + Nasi putih hangat + Salad kol wijen sangrai',
                'price' => 55000,
                'discount_price' => 48000,
                'badge_text' => 'Promo Hemat',
                'image_product_url' => '/assets/Images/Menus/salmon-teriyaki-bento.jpg',
                'is_available' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Dori Sambal Matah Fit',
                'description' => 'Fillet ikan dori goreng + Sambal matah Bali + Nasi merah + Sayur tumis',
                'price' => 40000,
                'discount_price' => null,
                'badge_text' => null,
                'image_product_url' => '/assets/Images/Menus/dori-sambal-matah-fit.jpg',
                'is_available' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}

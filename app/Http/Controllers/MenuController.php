<?php

namespace App\Http\Controllers;

use App\Models\Menu;
use App\Http\Requests\MenuRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MenuController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $menus = Menu::all();
        return Inertia::render('Menus/Index', [
            'menus' => $menus,
            'canManage' => Auth::user()?->role === 'admin' || Auth::user()?->role === 'manager',
        ]);
    }
    
    /**
     * Store a newly created resource in storage.
     */
    public function store(MenuRequest $request)
    {
        $data = $request->validated();
        unset($data['image']);

        if ($request->hasFile('image')) {
            $data['image_product_url'] = $request->file('image')->store('Images/Menus', 'public');
        }
        Menu::create($data);

        return redirect()->route('menus.index')->with('success', 'Menu item created successfully.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(MenuRequest $request, Menu $menu)
    {
        $data = $request->validated();
        unset($data['image']);

        if ($request->hasFile('image')) {
            $oldPath = $menu->getRawOriginal('image_product_url') ?? $menu->image_product_url;
            if ($oldPath && ! Str::startsWith($oldPath, ['/assets/Images/Menus/', 'http'])) {
                Storage::disk('public')->delete($oldPath);
            }
            $data['image_product_url'] = $request->file('image')->store('Images/Menus', 'public');
        }
        $menu->update($data);

        return redirect()->route('menus.index')->with('success', 'Menu item updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Menu $menu)
    {
        if ($menu->deliverySchedules()->exists()) {
            return back()->with('error', 'Menu tidak dapat dihapus karena masih digunakan pada jadwal pengiriman.');
        }

        $oldPath = $menu->getRawOriginal('image_product_url') ?? $menu->image_product_url;
        if ($oldPath && ! Str::startsWith($oldPath, ['/assets/Images/Menus/', 'http'])) {
            Storage::disk('public')->delete($oldPath);
        }

        $menu->delete();

        return redirect()->route('menus.index')->with('success', 'Menu item deleted successfully.');
    }
}

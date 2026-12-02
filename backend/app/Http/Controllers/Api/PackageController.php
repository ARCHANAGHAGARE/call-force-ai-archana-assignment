<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Package;
use Illuminate\Http\Request;

class PackageController extends Controller
{
    // Display packages with search and status filter
    public function index(Request $request)
    {
        
        $query = Package::query();

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return response()->json(
            $query->latest()->paginate(10)
        );
    }

    // Create package
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'included_minutes' => 'required|integer|min:0',
            'extra_minute_price' => 'required|numeric|min:0',
            'status' => 'required|in:active,inactive',
        ]);

        $package = Package::create($validated);

        return response()->json([
            'message' => 'Package created successfully',
            'package' => $package,
        ], 201);
    }

    // View single package
    public function show(Package $package)
    {
        return response()->json($package);
    }

    // Update package
    public function update(Request $request, Package $package)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'sometimes|required|numeric|min:0',
            'included_minutes' => 'sometimes|required|integer|min:0',
            'extra_minute_price' => 'sometimes|required|numeric|min:0',
            'status' => 'sometimes|required|in:active,inactive',
        ]);

        $package->update($validated);

        return response()->json([
            'message' => 'Package updated successfully',
            'package' => $package,
        ]);
    }

    // Delete package
    public function destroy(Package $package)
    {
        $package->delete();

        return response()->json([
            'message' => 'Package deleted successfully',
        ]);
    }
}

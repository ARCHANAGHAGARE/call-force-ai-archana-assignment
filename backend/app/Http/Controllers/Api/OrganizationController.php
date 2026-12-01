<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use Illuminate\Http\Request;

class OrganizationController extends Controller
{
    // Get organization list
    public function index(Request $request)
    {
        $query = Organization::query();

        // Search by name, email or phone
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date
        if ($request->filled('from_date')) {
            $query->whereDate(
                'created_at',
                '>=',
                $request->from_date
            );
        }

        if ($request->filled('to_date')) {
            $query->whereDate(
                'created_at',
                '<=',
                $request->to_date
            );
        }

        // Feature filters
        foreach ([
            'sms_enabled',
            'call_transfer_enabled',
            'caller_memory_enabled',
        ] as $feature) {

            if ($request->has($feature)) {
                $query->where(
                    $feature,
                    $request->boolean($feature)
                );
            }
        }

        // Pagination
        return response()->json(
            $query->latest()->paginate(10)
        );
    }

    // Create organization
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'status' => 'nullable|in:active,inactive',
            'sms_enabled' => 'nullable|boolean',
            'call_transfer_enabled' => 'nullable|boolean',
            'caller_memory_enabled' => 'nullable|boolean',
        ]);

        $organization = Organization::create($validated);

        return response()->json([
            'message' => 'Organization created successfully',
            'data' => $organization,
        ], 201);
    }

    // Get single organization
    public function show(Organization $organization)
    {
        return response()->json($organization);
    }

    // Update organization
    public function update(
        Request $request,
        Organization $organization
    ) {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'status' => 'nullable|in:active,inactive',
            'sms_enabled' => 'nullable|boolean',
            'call_transfer_enabled' => 'nullable|boolean',
            'caller_memory_enabled' => 'nullable|boolean',
        ]);

        $organization->update($validated);

        return response()->json([
            'message' => 'Organization updated successfully',
            'data' => $organization,
        ]);
    }

    // Delete organization (soft delete)
    public function destroy(Organization $organization)
    {
        $organization->delete();

        return response()->json([
            'message' => 'Organization deleted successfully',
        ]);
    }
}
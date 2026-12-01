<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Agent;
use Illuminate\Http\Request;

class AgentController extends Controller
{
    // List agents with search, filters and pagination
    public function index(Request $request)
    {
        $query = Agent::with('organization:id,name');

        // Search by name or phone
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // Organization filter
        if ($request->filled('organization_id')) {
            $query->where(
                'organization_id',
                $request->organization_id
            );
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Call type filter
        if ($request->filled('call_type')) {
            $query->where('call_type', $request->call_type);
        }

        return response()->json(
            $query->latest()->paginate(10)
        );
    }

    // Create agent
    public function store(Request $request)
    {
        $validated = $request->validate([
            'organization_id' => 'required|exists:organizations,id',
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'voice' => 'required|string|max:100',
            'languages' => 'required|array|min:1',
            'languages.*' => 'string',
            'call_type' => 'required|in:inbound,outbound,both',
            'call_transfer_enabled' => 'boolean',
            'connection_type' => 'required|in:web,sip',
            'status' => 'required|in:active,inactive',
        ]);

        $agent = Agent::create($validated);

        return response()->json([
            'message' => 'Agent created successfully',
            'agent' => $agent->load('organization:id,name'),
        ], 201);
    }

    // View single agent
    public function show(Agent $agent)
    {
        return response()->json(
            $agent->load('organization')
        );
    }

    // Update agent
    public function update(Request $request, Agent $agent)
    {
        $validated = $request->validate([
            'organization_id' => 'sometimes|required|exists:organizations,id',
            'name' => 'sometimes|required|string|max:255',
            'phone' => 'sometimes|required|string|max:20',
            'voice' => 'sometimes|required|string|max:100',
            'languages' => 'sometimes|required|array|min:1',
            'languages.*' => 'string',
            'call_type' => 'sometimes|required|in:inbound,outbound,both',
            'call_transfer_enabled' => 'sometimes|boolean',
            'connection_type' => 'sometimes|required|in:web,sip',
            'status' => 'sometimes|required|in:active,inactive',
        ]);

        $agent->update($validated);

        return response()->json([
            'message' => 'Agent updated successfully',
            'agent' => $agent->load('organization:id,name'),
        ]);
    }

    // Delete agent
    public function destroy(Agent $agent)
    {
        $agent->delete();

        return response()->json([
            'message' => 'Agent deleted successfully',
        ]);
    }
}

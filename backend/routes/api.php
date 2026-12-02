
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Models\User;

use App\Http\Controllers\Api\OrganizationController;
use App\Http\Controllers\Api\AgentController;
use App\Http\Controllers\Api\PackageController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\StripeWebhookController;
use Illuminate\Support\Facades\Hash;
// Public Login
Route::post('/login', function (Request $request) {

    $credentials = $request->validate([
        'email' => 'required|email',
        'password' => 'required|string',
    ]);

    $user = User::where('email', $credentials['email'])->first();

    if (!$user || !Hash::check($credentials['password'], $user->password)) {
        return response()->json([
            'message' => 'Invalid email or password',
        ], 401);
    }

    if (!$user->is_active) {
        return response()->json([
            'message' => 'Your account is inactive',
        ], 403);
    }

    $token = $user->createToken('admin-token')->plainTextToken;

    return response()->json([
        'message' => 'Login successful',
        'token' => $token,
        'user' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
        ],
    ]);
});


// Stripe Webhook - Public route, verified by Stripe signature
Route::post('/stripe/webhook', [
    StripeWebhookController::class,
    'handle'
]);


// Authenticated Routes
Route::middleware('auth:sanctum')->group(function () {

    // Logout
    Route::post('/logout', function (Request $request) {

        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    });

    // Current Admin
    Route::get('/user', function (Request $request) {
        return response()->json([
            'user' => $request->user()->only([
                'id',
                'name',
                'email',
                'role',
                'is_active',
            ]),
        ]);
    });


    // Dashboard - All Roles
    Route::get('/dashboard', function () {
        return response()->json([
            'message' => 'Dashboard access successful',
        ]);
    });


    // Organizations - Super Admin and Support
    Route::middleware('admin.role:super_admin,support')->group(function () {

        Route::apiResource(
            'organizations',
            OrganizationController::class
        );

    });


    // Agents - Super Admin and Support
    Route::middleware('admin.role:super_admin,support')->group(function () {

        Route::apiResource(
            'agents',
            AgentController::class
        );

    });


    // Packages - Super Admin only
    Route::middleware('admin.role:super_admin')->group(function () {

        Route::apiResource(
            'packages',
            PackageController::class
        );

    });


    // Payments - All Roles can view
    Route::middleware('admin.role:super_admin,finance,support')->group(function () {

        Route::get('/payments', [
            PaymentController::class,
            'index'
        ]);

    });


    // Checkout - Super Admin only for now
    Route::middleware('admin.role:super_admin')->group(function () {

        Route::post('/payments/checkout', [
            PaymentController::class,
            'checkout'
        ]);

    });

});

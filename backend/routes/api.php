<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Hash;

use App\Models\User;

use App\Http\Controllers\Api\FinanceController;
use App\Http\Controllers\Api\OrganizationController;
use App\Http\Controllers\Api\AgentController;
use App\Http\Controllers\Api\PackageController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\StripeWebhookController;


// ==========================================
// PUBLIC LOGIN
// ==========================================

Route::post('/login', function (Request $request) {

    $credentials = $request->validate([
        'email' => 'required|email',
        'password' => 'required|string',
    ]);

    $user = User::where('email', $credentials['email'])->first();

    if (
        !$user ||
        !Hash::check($credentials['password'], $user->password)
    ) {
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


// ==========================================
// STRIPE WEBHOOK
// ==========================================

Route::post('/stripe/webhook', [
    StripeWebhookController::class,
    'handle'
]);


// ==========================================
// AUTHENTICATED ROUTES
// ==========================================

Route::middleware('auth:sanctum')->group(function () {

    // LOGOUT
    Route::post('/logout', function (Request $request) {

        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    });


    // CURRENT ADMIN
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


    // DASHBOARD
    Route::get('/dashboard', function () {

        return response()->json([
            'message' => 'Dashboard access successful',
        ]);
    });


    // ======================================
    // ORGANIZATIONS
    // SUPER ADMIN + SUPPORT
    // ======================================

    Route::middleware('admin.role:super_admin,support')->group(function () {

        Route::apiResource(
            'organizations',
            OrganizationController::class
        );

        Route::apiResource(
            'agents',
            AgentController::class
        );

    });


    // ======================================
    // PACKAGES
    // SUPER ADMIN ONLY
    // ======================================

    Route::middleware('admin.role:super_admin')->group(function () {

        Route::apiResource(
            'packages',
            PackageController::class
        );

    });


    // ======================================
    // PAYMENTS
    // SUPER ADMIN + FINANCE + SUPPORT
    // ======================================

    Route::middleware('admin.role:super_admin,finance,support')->group(function () {

        Route::get('/payments', [
            PaymentController::class,
            'index'
        ]);

    });


    // CHECKOUT - SUPER ADMIN ONLY
    Route::middleware('admin.role:super_admin')->group(function () {

        Route::post('/payments/checkout', [
            PaymentController::class,
            'checkout'
        ]);

    });


    // ======================================
    // FINANCE MODULE
    // SUPER ADMIN + FINANCE
    // ======================================

    Route::prefix('finance')
        ->middleware('admin.role:super_admin,finance')
        ->group(function () {

            Route::get('/summary', [
                FinanceController::class,
                'summary'
            ]);

            Route::get('/monthly-trend', [
                FinanceController::class,
                'monthlyTrend'
            ]);

            Route::get('/transactions', [
                FinanceController::class,
                'transactions'
            ]);

            Route::get('/organization-totals', [
                FinanceController::class,
                'organizationTotals'
            ]);

            Route::get('/export', [
                FinanceController::class,
                'export'
            ]);

        });

});

<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\OrganizationController;


Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/dashboard-test', function () {

    return response()->json([
        'message' => 'Call Force AI API is working',
        'organizations' => 57,
        'agents' => 277,
        'calls' => 177,
        'profit' => 3777,
    ]);

});

Route::apiResource(
    'organizations',
    OrganizationController::class
);

<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Package;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Stripe\Stripe;
use Stripe\Checkout\Session as StripeSession;

class PaymentController extends Controller
{
    // Display payment history
    public function index(Request $request)
    {
        $payments = Payment::with(['organization:id,name', 'package:id,name'])
            ->when($request->organization_id, function ($query, $organizationId) {
                $query->where('organization_id', $organizationId);
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->latest()
            ->paginate(10);

        return response()->json($payments);
    }

    // Create Stripe checkout session
    public function checkout(Request $request)
    {
        $validated = $request->validate([
            'organization_id' => 'required|exists:organizations,id',
            'package_id' => 'required|exists:packages,id',
        ]);

        $organization = Organization::findOrFail(
            $validated['organization_id']
        );

        $package = Package::where('status', 'active')
            ->findOrFail($validated['package_id']);

        if ((float) $package->price <= 0) {
            return response()->json([
                'message' => 'Package price must be greater than zero.'
            ], 422);
        }

        $currency = config('services.stripe.currency', 'inr');

        // Create pending payment record
        $payment = Payment::create([
            'organization_id' => $organization->id,
            'package_id' => $package->id,
            'user_id' => $request->user()->id,
            'amount' => $package->price,
            'currency' => $currency,
            'status' => 'pending',
        ]);

        try {
            Stripe::setApiKey(config('services.stripe.secret'));

            $session = StripeSession::create([
                'mode' => 'payment',

                'line_items' => [[
                    'price_data' => [
                        'currency' => $currency,
                        'product_data' => [
                            'name' => $package->name,
                            'description' => $package->description
                                ?? 'Call Force AI package',
                        ],
                        'unit_amount' => (int) round(
                            (float) $package->price * 100
                        ),
                    ],
                    'quantity' => 1,
                ]],

                'metadata' => [
                    'payment_id' => (string) $payment->id,
                    'organization_id' => (string) $organization->id,
                ],

                'success_url' => rtrim(
                    config('app.frontend_url', env('FRONTEND_URL')),
                    '/'
                ) . '/payments?success=1',

                'cancel_url' => rtrim(
                    config('app.frontend_url', env('FRONTEND_URL')),
                    '/'
                ) . '/payments?cancelled=1',
            ]);

            $payment->update([
                'stripe_checkout_session_id' => $session->id,
            ]);

            return response()->json([
                'message' => 'Checkout session created.',
                'checkout_url' => $session->url,
                'payment_id' => $payment->id,
            ]);

        } catch (\Throwable $e) {
            $payment->update(['status' => 'failed']);

            return response()->json([
                'message' => 'Unable to create Stripe checkout session.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Stripe\Webhook;
use Stripe\Exception\SignatureVerificationException;

class StripeWebhookController extends Controller
{
    public function handle(Request $request)
    {
        $payload = $request->getContent();
        $signature = $request->header('Stripe-Signature');

        try {
            $event = Webhook::constructEvent(
                $payload,
                $signature,
                config('services.stripe.webhook_secret')
            );
        } catch (\UnexpectedValueException $e) {
            return response()->json([
                'message' => 'Invalid webhook payload.'
            ], 400);
        } catch (SignatureVerificationException $e) {
            return response()->json([
                'message' => 'Invalid Stripe signature.'
            ], 400);
        }

        // Process successful checkout events only
        if (
            $event->type === 'checkout.session.completed' ||
            $event->type === 'checkout.session.async_payment_succeeded'
        ) {
            $session = $event->data->object;

            // Do not credit the wallet unless Stripe confirms payment.
            if ($session->payment_status !== 'paid') {
                return response()->json(['received' => true]);
            }

            $paymentId = $session->metadata->payment_id ?? null;

            if (!$paymentId) {
                return response()->json([
                    'message' => 'Payment reference missing.'
                ], 400);
            }

            DB::transaction(function () use ($paymentId, $session) {
                $payment = Payment::whereKey($paymentId)
                    ->lockForUpdate()
                    ->first();

                if (!$payment) {
                    return;
                }

                // Idempotency: never credit a payment twice.
                if ($payment->status === 'paid') {
                    return;
                }

                // Verify that this is the checkout session we created.
                if (
                    $payment->stripe_checkout_session_id !== $session->id
                ) {
                    return;
                }

                // Verify amount and currency before crediting.
                $expectedAmount = (int) round(
                    (float) $payment->amount * 100
                );

                if (
                    (int) $session->amount_total !== $expectedAmount ||
                    strtolower($session->currency) !==
                        strtolower($payment->currency)
                ) {
                    return;
                }

                $payment->update([
                    'status' => 'paid',
                    'stripe_payment_intent_id' =>
                        is_string($session->payment_intent)
                            ? $session->payment_intent
                            : null,
                    'paid_at' => now(),
                ]);

                // Credit the organization's wallet exactly once.
                $payment->organization()
                    ->increment('wallet_balance', $payment->amount);
            });
        }

        return response()->json(['received' => true]);
    }
}
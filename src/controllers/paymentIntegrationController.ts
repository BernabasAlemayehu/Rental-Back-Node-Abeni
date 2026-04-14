import { Request, Response } from "express";
import Stripe from "stripe";
import Payment from "../models/payment";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2025-01-27.acacia' as any,
});

export const createCheckoutSession = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const { paymentId } = req.body;
  const ownerId = req.session.user.ownerId;

  try {
    const payment = await Payment.findOne({ where: { id: paymentId, ownerId } });
    if (!payment) return res.status(404).send("Payment record not found");

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${payment.type} - INV-${payment.id}`,
            },
            unit_amount: Math.round(payment.amount * 100), // amount in cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel`,
      metadata: {
        paymentId: payment.id.toString(),
        ownerId: ownerId.toString(),
      },
    });

    res.json({ url: session.url });
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const stripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder'
    );
  } catch (err: any) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const paymentId = session.metadata?.paymentId;

    if (paymentId) {
      await Payment.update(
        { status: 'Paid', paidDate: new Date(), referenceNumber: session.id },
        { where: { id: paymentId } }
      );
      console.log(`Payment ${paymentId} marked as PAID via Stripe`);
    }
  }

  res.json({ received: true });
};

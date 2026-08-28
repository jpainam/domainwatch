import type Stripe from "stripe";

import { requireEnv, stripe } from "@/lib/stripe";
import { recordWatch, syncSubscription } from "@/lib/watches";

/** Needs the Node runtime: the signature check and `pg` both want Node APIs. */
export const runtime = "nodejs";

/**
 * Where a watch actually comes into existence.
 *
 * Fulfilment cannot live on the success page — someone can pay and close the
 * tab before it loads, and with a delayed payment method the money lands hours
 * later. Stripe retries this endpoint until it gets a 2xx, so every paid
 * checkout eventually becomes a row.
 */
export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Missing stripe-signature", { status: 400 });
  }

  // The raw body, byte for byte. Parsing it first would break the signature.
  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      payload,
      signature,
      requireEnv("STRIPE_WEBHOOK_SECRET"),
    );
  } catch (error) {
    // A bad signature is either a misconfigured secret or a forgery. Never
    // process the body, and never echo the reason back to the caller.
    console.error("[stripe] rejected webhook", error);
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await fulfill(event.data.object);
        break;

      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncSubscription({
          stripeSubscriptionId: event.data.object.id,
          status: watchStatus(event.data.object.status),
          currentPeriodEnd: periodEnd(event.data.object),
        });
        break;

      case "checkout.session.async_payment_failed":
        // No row was written for this session, so there is nothing to undo.
        console.warn("[stripe] delayed payment failed", event.data.object.id);
        break;

      default:
        break;
    }
  } catch (error) {
    // A 500 tells Stripe to retry, which is what we want for a database blip.
    console.error(`[stripe] failed handling ${event.type}`, error);
    return new Response("Handler failed", { status: 500 });
  }

  return Response.json({ received: true });
}

/**
 * Turns a paid Checkout Session into a watch. The domain arrives in metadata
 * (we put it there), the email arrives from Stripe's own collection.
 */
async function fulfill(session: Stripe.Checkout.Session) {
  // With a delayed-notification payment method the completed event fires while
  // the session is still unpaid; the async_payment_succeeded event follows.
  if (session.payment_status === "unpaid") return;

  const domain = session.metadata?.domain;
  const email =
    session.customer_details?.email ?? session.customer_email ?? null;

  if (!domain || !email) {
    // Nothing to retry into existence — a session missing either half is a bug
    // upstream, and returning 200 stops Stripe from retrying it forever.
    console.error("[stripe] session missing domain or email", session.id);
    return;
  }

  // The session's subscription is an ID string unless it was expanded.
  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : (session.subscription?.id ?? null);

  const subscription = subscriptionId
    ? await stripe.subscriptions.retrieve(subscriptionId)
    : null;

  await recordWatch({
    id: crypto.randomUUID(),
    domain: domain.toLowerCase(),
    email: email.toLowerCase(),
    stripeSessionId: session.id,
    stripeCustomerId:
      typeof session.customer === "string"
        ? session.customer
        : (session.customer?.id ?? null),
    stripeSubscriptionId: subscriptionId,
    currentPeriodEnd: subscription ? periodEnd(subscription) : null,
  });
}

/**
 * Paid-through date. Since the Basil API versions the billing period lives on
 * the subscription's items rather than the subscription, so take the furthest
 * one out.
 */
function periodEnd(subscription: Stripe.Subscription): Date | null {
  const ends = subscription.items.data
    .map((item) => item.current_period_end)
    .filter((value): value is number => typeof value === "number");

  if (ends.length === 0) return null;
  return new Date(Math.max(...ends) * 1000);
}

/**
 * Collapses Stripe's seven subscription states into the three the watcher
 * cares about: keep checking, keep checking but chase the card, or stop.
 */
function watchStatus(status: Stripe.Subscription.Status): string {
  switch (status) {
    case "active":
    case "trialing":
      return "active";
    case "past_due":
    case "unpaid":
    case "incomplete":
      return "past_due";
    default:
      return "canceled";
  }
}

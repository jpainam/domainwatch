import "server-only";

import Stripe from "stripe";

/**
 * Server-side Stripe. Instantiated per module load, never per request, and
 * never on the client: the secret key must not reach the browser.
 *
 * The API version is left to the SDK, which pins the version its types were
 * generated against. Setting it by hand only invites the two to drift.
 */
export const stripe = new Stripe(requireEnv("STRIPE_SECRET_KEY"), {
  appInfo: { name: "domainwatch" },
});

/** $5.00 a year, in the smallest currency unit Stripe bills in. */
export const WATCH_PRICE_CENTS = 500;
export const WATCH_CURRENCY = "usd";

/**
 * Stable handle for the one price this product sells. Looking it up by key
 * rather than hardcoding an ID means a fresh Stripe account (or a new sandbox)
 * configures itself on the first checkout instead of 500ing on a missing ID.
 */
const PRICE_LOOKUP_KEY = "domain_watch_yearly";

/**
 * Software as a service, personal use. Stripe's Managed Payments is on by
 * default and refuses a line item whose product has no tax code, so this has
 * to be set even before Stripe Tax is turned on. Change it if the buyers turn
 * out to be businesses (`txcd_10103001`).
 */
const PRODUCT_TAX_CODE = "txcd_10103000";

/**
 * Tags every session so the Dashboard can compare this checkout flow against
 * any other we add later. The random suffix is fixed on purpose — it labels
 * the flow, not the session.
 */
const INTEGRATION_IDENTIFIER = "domainwatch_landing_qtdvhmwe";

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

/**
 * The public origin Stripe sends people back to. Falls back to the auth URL,
 * which is the same origin in every environment we run.
 */
export function appUrl(): string {
  const url =
    process.env.APP_URL ??
    process.env.BETTER_AUTH_URL ??
    "http://localhost:3001";
  return url.replace(/\/$/, "");
}

let cachedPriceId: string | undefined;

/**
 * Resolves the yearly watch price, creating the Product and Price once if the
 * account has never seen them. `STRIPE_PRICE_ID` short-circuits the lookup for
 * accounts that manage their catalog in the Dashboard.
 */
async function watchPriceId(): Promise<string> {
  if (process.env.STRIPE_PRICE_ID) return process.env.STRIPE_PRICE_ID;
  if (cachedPriceId) return cachedPriceId;

  const existing = await stripe.prices.list({
    lookup_keys: [PRICE_LOOKUP_KEY],
    active: true,
    limit: 1,
  });

  const price =
    existing.data[0] ??
    (await stripe.prices.create({
      lookup_key: PRICE_LOOKUP_KEY,
      currency: WATCH_CURRENCY,
      unit_amount: WATCH_PRICE_CENTS,
      recurring: { interval: "year" },
      product_data: { name: "Domain watch", tax_code: PRODUCT_TAX_CODE },
    }));

  cachedPriceId = price.id;
  return price.id;
}

/**
 * Opens a Checkout Session for one domain.
 *
 * The domain rides along in `metadata` and Stripe collects the email, so the
 * `checkout.session.completed` webhook carries both halves of a watch and the
 * app never has to hold an unpaid signup.
 */
export async function createWatchCheckout(domain: string) {
  const price = await watchPriceId();
  const origin = appUrl();

  return stripe.checkout.sessions.create({
    mode: "subscription",
    // No `payment_method_types`: omitting it lets Stripe pick the methods with
    // the best chance of converting for each visitor.
    line_items: [{ price, quantity: 1 }],
    // Copied onto the subscription so renewal events know the domain too.
    metadata: { domain },
    subscription_data: { metadata: { domain } },
    integration_identifier: INTEGRATION_IDENTIFIER,
    success_url: `${origin}/?watched={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/?canceled=1`,
  });
}

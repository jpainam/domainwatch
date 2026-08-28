"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";

import { normalizeDomain } from "@/lib/domain";
import { createWatchCheckout } from "@/lib/stripe";

export type WatchFormState = {
  error?: string;
  /** Echoed back so a rejected domain stays in the field. */
  domain?: string;
};

/**
 * The landing page's only action: validate the domain and hand the visitor to
 * Stripe, which collects the email and the $5.
 *
 * Nothing is written here. The watch is created by the webhook once Stripe
 * confirms the payment, so an abandoned checkout leaves no trace.
 */
export async function startWatch(
  _prev: WatchFormState,
  formData: FormData,
): Promise<WatchFormState> {
  const raw = String(formData.get("domain") ?? "");
  const result = normalizeDomain(raw);

  if (!result.ok) {
    return { error: result.error, domain: raw };
  }

  let checkoutUrl: string | null;
  try {
    const session = await createWatchCheckout(result.domain);
    checkoutUrl = session.url;
  } catch (error) {
    console.error("[watch] could not open checkout", error);
    return {
      error: "Couldn't reach Stripe just now. Try again in a moment.",
      domain: raw,
    };
  }

  if (!checkoutUrl) {
    return { error: "Stripe didn't return a checkout page.", domain: raw };
  }

  // `redirect` throws to unwind the action, so it must sit outside the try
  // above or the catch would swallow it and report a Stripe outage.
  // `typedRoutes` types this argument as an internal route; Stripe's checkout
  // URL is external, which the docs handle with an explicit `as Route` cast.
  redirect(checkoutUrl as Route);
}

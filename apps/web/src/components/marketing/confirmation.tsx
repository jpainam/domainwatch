import { stripe } from "@/lib/stripe";
import { findWatchBySession } from "@/lib/watches";

/**
 * Shown when Stripe sends someone back after paying.
 *
 * The watch itself is created by the webhook, which may not have landed yet,
 * so the domain and email are read from the Checkout Session — authoritative
 * and available the instant the redirect happens.
 */
export async function Confirmation({ sessionId }: { sessionId: string }) {
  let domain: string | undefined;
  let email: string | undefined;

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === "unpaid") return null;
    domain = session.metadata?.domain ?? undefined;
    email = session.customer_details?.email ?? undefined;
  } catch (error) {
    // A stale or forged session ID in the URL isn't worth a broken page.
    console.error("[confirmation] could not read session", error);
    return null;
  }

  if (!domain) return null;

  // Purely informational: if the webhook has already run we can say the watch
  // is live rather than that it's being set up.
  let recorded = false;
  try {
    recorded = Boolean(await findWatchBySession(sessionId));
  } catch {
    recorded = false;
  }

  return (
    <div
      role="status"
      className="mx-auto mb-10 w-full max-w-xl rounded-xl bg-card px-5 py-4 text-left shadow-card"
    >
      <p className="text-sm font-semibold text-foreground">
        Watching <span className="font-mono text-signal">{domain}</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {recorded
          ? "It's on the register below."
          : "Setting it up now — it'll appear on the register in a moment."}{" "}
        {email ? `We'll email ${email} the moment anything changes.` : null}
      </p>
    </div>
  );
}

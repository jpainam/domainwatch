import "server-only";

import { db } from "@domainwatch/db";
import { watch } from "@domainwatch/db/schema/watch";
import { desc, eq, sql } from "drizzle-orm";

/**
 * The register on the landing page: what we're currently watching, newest
 * first. One row per domain even when several people watch the same name, and
 * no email ever leaves this function — the register is public.
 */
export async function listWatchedDomains(limit = 24) {
  return db
    .select({
      domain: watch.domain,
      // Aggregated, not grouped on: two people watching the same name can
      // briefly hold different `lastState` values while the watcher sweeps,
      // and grouping on it would split one domain across two rows.
      lastState: sql<string | null>`max(${watch.lastState})`.as("last_state"),
      expiresAt: sql<Date | null>`max(${watch.expiresAt})`.as("expires_at"),
      since: sql<Date>`min(${watch.createdAt})`.as("since"),
      watchers: sql<number>`count(*)::int`.as("watchers"),
    })
    .from(watch)
    .where(eq(watch.status, "active"))
    .groupBy(watch.domain)
    .orderBy(desc(sql`min(${watch.createdAt})`))
    .limit(limit);
}

/**
 * Looks up the watch a finished Checkout Session created, so the success
 * banner can name the domain. Returns undefined while the webhook is still in
 * flight — the page treats that as "paid, landing shortly".
 */
export async function findWatchBySession(sessionId: string) {
  const [row] = await db
    .select()
    .from(watch)
    .where(eq(watch.stripeSessionId, sessionId))
    .limit(1);
  return row;
}

/**
 * Records a paid watch. Called only from the Stripe webhook.
 *
 * Two unique indexes make this safe to replay: the session ID catches a
 * redelivered event, and (domain, email) catches the same person paying twice
 * for the same name. Either way the row is updated, never duplicated.
 */
export async function recordWatch(input: {
  id: string;
  domain: string;
  email: string;
  stripeSessionId: string;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  currentPeriodEnd: Date | null;
}) {
  await db
    .insert(watch)
    .values({ ...input, status: "active" })
    .onConflictDoUpdate({
      target: [watch.domain, watch.email],
      set: {
        status: "active",
        stripeSessionId: input.stripeSessionId,
        stripeCustomerId: input.stripeCustomerId,
        stripeSubscriptionId: input.stripeSubscriptionId,
        currentPeriodEnd: input.currentPeriodEnd,
        updatedAt: new Date(),
      },
    });
}

/**
 * Mirrors a Stripe subscription state change onto every watch that
 * subscription pays for. A canceled subscription stops the watcher; a renewal
 * pushes the paid-through date out a year.
 */
export async function syncSubscription(input: {
  stripeSubscriptionId: string;
  status: string;
  currentPeriodEnd: Date | null;
}) {
  await db
    .update(watch)
    .set({
      status: input.status,
      currentPeriodEnd: input.currentPeriodEnd,
      updatedAt: new Date(),
    })
    .where(eq(watch.stripeSubscriptionId, input.stripeSubscriptionId));
}

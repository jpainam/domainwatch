import { index, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

/**
 * One row per (domain, email) pair somebody is paying us to watch.
 *
 * The row is created by the Stripe webhook, not by the checkout form: a visitor
 * types a domain, Stripe collects the email and the money, and the
 * `checkout.session.completed` event hands both back with the domain riding in
 * the session metadata. Nothing here is written from the browser, so there is
 * no unpaid row to garbage-collect.
 */
export const watch = pgTable(
  "watch",
  {
    id: text("id").primaryKey(),
    /** Registrable domain, lowercased and punycoded. See `normalizeDomain`. */
    domain: text("domain").notNull(),
    /** Whoever paid, as Stripe recorded them at checkout. */
    email: text("email").notNull(),
    /** active | past_due | canceled — mirrors the Stripe subscription. */
    status: text("status").notNull().default("active"),
    stripeCustomerId: text("stripe_customer_id"),
    stripeSubscriptionId: text("stripe_subscription_id"),
    /** Idempotency key for the webhook: one watch per Checkout Session. */
    stripeSessionId: text("stripe_session_id").notNull(),
    /** Paid through this date; the watcher stops when it passes with no renewal. */
    currentPeriodEnd: timestamp("current_period_end"),
    /**
     * What the last registry lookup saw: registered | expired | pending_delete
     * | available. Null until the watcher has run once.
     */
    lastState: text("last_state"),
    lastCheckedAt: timestamp("last_checked_at"),
    /** Registry expiry as reported by RDAP, when the registry publishes one. */
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    // Replaying a webhook must not create a second watch.
    uniqueIndex("watch_stripe_session_uidx").on(table.stripeSessionId),
    // The same person paying twice for the same domain is a mistake, not a
    // second watch; the webhook upserts onto this.
    uniqueIndex("watch_domain_email_uidx").on(table.domain, table.email),
    // The register on the landing page, and the watcher's due-check sweep.
    index("watch_domain_idx").on(table.domain),
    index("watch_status_idx").on(table.status),
  ],
);

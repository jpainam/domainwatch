/**
 * The facts both legal pages assert, in one place.
 *
 * Terms and Privacy name the same entity, carry the same effective date, and
 * describe the same set of processors. Stating each once means a change of
 * provider or of address is a single edit instead of a hunt through prose,
 * and it keeps the claims auditable: everything below should be checkable
 * against the code, an env var, or a signed contract.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * TODO before launch — every value marked PLACEHOLDER is not yet true.
 * Publishing a legal page that names the wrong entity or an inbox nobody
 * reads is worse than publishing none, so fill these in first, then have a
 * lawyer read both pages. Nothing here is legal advice.
 * ─────────────────────────────────────────────────────────────────────────
 */

export const legal = {
  /** Product name, as it appears to a customer. */
  product: "Domainwatch",

  /** PLACEHOLDER — the registered entity a customer actually contracts with. */
  entity: "Your Company LLC",

  /** PLACEHOLDER — whose law governs, and whose courts hear a dispute. */
  governingState: "Delaware",
  governingCountry: "United States",

  /**
   * PLACEHOLDER — where cancellation requests, privacy requests and legal
   * notices land. One inbox that is answered beats three that are not.
   */
  contactEmail: "support@example.com",

  /**
   * Shown on both pages. ISO so it sorts and formats predictably. Bump it in
   * the same commit that changes what either page says.
   */
  effective: "2026-08-28",

  /** Price of one watch, stated once so the pages cannot drift from Stripe. */
  price: "$5",
  interval: "year",
} as const;

/** The effective date, written the way the pages display it. */
export function legalDate() {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${legal.effective}T00:00:00Z`));
}

export type Processor = {
  name: string;
  purpose: string;
  /** What actually reaches them. Specific enough to be verifiable. */
  data: string;
};

/**
 * Third parties that receive customer data, and why.
 *
 * Every row must be traceable to something real in this repo. Stripe is named
 * because `src/lib/stripe.ts` sends them the domain and they collect the
 * email. The last three are stated by role rather than brand, which stays
 * true across a migration.
 *
 * TODO: name the hosting, database and email vendors once production is
 * fixed. A reviewer will ask, and a named row saves that email.
 */
export const PROCESSORS: readonly Processor[] = [
  {
    name: "Stripe, Inc.",
    purpose: "Takes the payment and holds the billing record.",
    data: "Your email address and card details, entered on Stripe's own form, plus the domain you asked us to watch. Card numbers never reach our servers.",
  },
  {
    name: "Cloud application hosting",
    purpose: "Serves the website.",
    data: "Everything you send passes through in transit. Request logs hold IP address, user agent and the URL requested.",
  },
  {
    name: "Managed database hosting",
    purpose: "Stores the watch — the domain, your email, and the payment status.",
    data: "The watch record, encrypted at rest and reachable only by the application.",
  },
  {
    name: "Email delivery",
    purpose: "Sends the alert when a watched domain changes state.",
    data: "Your email address and the contents of the alert.",
  },
];

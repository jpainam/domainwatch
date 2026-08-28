/**
 * Everything the app knows about turning what somebody typed into a domain we
 * can watch. Deliberately lenient about the input (people paste URLs, add
 * "www.", type in caps) and strict about the output: one lowercase, punycoded,
 * dotted name with no scheme, path, port, or trailing dot.
 */

/** Longest label and overall length the DNS allows. */
const MAX_LABEL = 63;
const MAX_DOMAIN = 253;

/**
 * A label is alphanumeric with interior hyphens. Unicode is punycoded to
 * `xn--…` by `URL` before we get here, so ASCII is the whole alphabet.
 */
const LABEL = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

export type DomainResult =
  | { ok: true; domain: string }
  | { ok: false; error: string };

export function normalizeDomain(input: string): DomainResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Enter a domain to watch." };

  // Let `URL` do the parsing: it strips the scheme, path, query, port, and
  // userinfo, and punycodes unicode labels for us. It needs a scheme, so add
  // one when the input has none.
  let host: string;
  try {
    const url = new URL(
      /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`,
    );
    host = url.hostname;
  } catch {
    return { ok: false, error: "That doesn't look like a domain." };
  }

  // `URL` keeps a trailing root dot ("example.com.") and lowercases for us.
  // `www.` is dropped too: the registry record people are waiting on lives on
  // the registrable name, and nobody means the host when they paste a URL.
  const domain = host
    .replace(/\.$/, "")
    .toLowerCase()
    .replace(/^www\.(?=[^.]+\.)/, "");

  if (domain.length > MAX_DOMAIN) {
    return { ok: false, error: "That domain is too long." };
  }

  const labels = domain.split(".");
  if (labels.length < 2) {
    return { ok: false, error: "Include the extension, like example.com." };
  }

  for (const label of labels) {
    if (label.length > MAX_LABEL || !LABEL.test(label)) {
      return { ok: false, error: "That doesn't look like a domain." };
    }
  }

  // A bare number-only TLD is an IP address, not something with a registry to
  // watch. `1.2.3.4` parses as a hostname but has no expiry.
  const tld = labels[labels.length - 1]!;
  if (!/^[a-z]/.test(tld)) {
    return { ok: false, error: "Watch a domain name, not an IP address." };
  }

  return { ok: true, domain };
}

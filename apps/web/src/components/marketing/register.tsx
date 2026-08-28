import { listWatchedDomains } from "@/lib/watches";

/**
 * How the register renders each registry state. `registered` is the quiet
 * default; anything else is news, so it gets the coral.
 */
const STATE_LABEL: Record<string, { label: string; live: boolean }> = {
  registered: { label: "Registered", live: false },
  expired: { label: "Expired", live: true },
  pending_delete: { label: "Pending delete", live: true },
  available: { label: "Available", live: true },
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

/**
 * The public register: every domain someone is paying us to watch. No emails —
 * the register says what is being watched, never by whom.
 */
export async function Register() {
  let rows: Awaited<ReturnType<typeof listWatchedDomains>> = [];

  try {
    rows = await listWatchedDomains();
  } catch (error) {
    // A register that can't load shouldn't take the checkout form down with
    // it; the page renders without this section instead.
    console.error("[register] could not load watched domains", error);
    return null;
  }

  if (rows.length === 0) return null;

  return (
    <section className="mx-auto mt-16 w-full max-w-md" aria-labelledby="register-heading">
      <h2
        id="register-heading"
        className="text-center text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase"
      >
        On watch
      </h2>

      <ul className="mt-6 divide-y divide-border overflow-hidden rounded-xl bg-card shadow-card">
        {rows.map((row) => {
          const state = row.lastState
            ? STATE_LABEL[row.lastState]
            : undefined;

          return (
            <li
              key={row.domain}
              className="flex items-center justify-between gap-4 px-4 py-3"
            >
              <span className="truncate font-mono text-sm text-foreground">
                {row.domain}
              </span>

              <span className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                {row.watchers > 1 ? (
                  <span title={`${row.watchers} people watching`}>
                    ×{row.watchers}
                  </span>
                ) : null}

                {state ? (
                  <span
                    className={
                      state.live
                        ? "rounded-full bg-signal/15 px-2 py-0.5 font-medium text-signal"
                        : "rounded-full bg-muted px-2 py-0.5"
                    }
                  >
                    {state.label}
                  </span>
                ) : (
                  <span className="rounded-full bg-muted px-2 py-0.5">
                    Checking
                  </span>
                )}

                {/* The date is the first thing to go on a narrow screen; the
                    domain itself must not be the part that truncates. */}
                <time
                  className="hidden sm:inline"
                  dateTime={new Date(row.since).toISOString()}
                >
                  since {dateFormat.format(new Date(row.since))}
                </time>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

import Image from "next/image";
import Link from "next/link";

import { legal, legalDate } from "@/lib/legal";

/**
 * The shell both legal documents render into.
 *
 * A legal page is read two ways. Someone lands with one question and needs to
 * reach the answer, which is what the numbered sections and the contents list
 * are for: every heading has a stable anchor, so a support reply can link to
 * /privacy#register rather than say "see the privacy policy". Someone else
 * reads the whole thing, which is why the body is one column at reading width
 * with nothing breaking the flow.
 */
export type LegalSection = {
  /** Anchor slug. Treat it as public: links to it get pasted into email. */
  id: string;
  heading: string;
  body: React.ReactNode;
};

/** Inline link styling, matching the rest of the prose. */
export const LEGAL_LINK =
  "font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors";

export function LegalList({ items }: { items: readonly React.ReactNode[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3">
          <span
            aria-hidden
            className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** The public inbox, rendered as a link. Used by both documents. */
export function LegalEmail() {
  return (
    <a href={`mailto:${legal.contactEmail}`} className={LEGAL_LINK}>
      {legal.contactEmail}
    </a>
  );
}

export function LegalPage({
  title,
  lede,
  sections,
}: {
  title: string;
  /** Opening paragraph, in the same plain voice as the landing page. */
  lede: React.ReactNode;
  sections: readonly LegalSection[];
}) {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16 sm:py-20">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <Image
          src="/images/icon.png"
          alt=""
          aria-hidden
          width={64}
          height={59}
          className="h-6 w-auto"
        />
        {legal.product}
      </Link>

      <h1 className="mt-8 text-3xl text-balance sm:text-4xl">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-balance text-muted-foreground">
        {lede}
      </p>
      <p className="mt-4 text-sm text-muted-foreground">
        Effective{" "}
        <time dateTime={legal.effective} className="text-foreground">
          {legalDate()}
        </time>
        . {legal.entity} operates {legal.product}.
      </p>

      <nav
        aria-label="Contents"
        className="mt-10 rounded-xl bg-card p-5 shadow-card"
      >
        <h2 className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Contents
        </h2>
        <ol className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {sections.map((section, index) => (
            <li key={section.id} className="flex gap-2 text-sm">
              <span className="text-muted-foreground tabular-nums">
                {index + 1}.
              </span>
              <a
                href={`#${section.id}`}
                className="text-foreground/75 transition-colors hover:text-foreground"
              >
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-12 space-y-10 leading-relaxed text-muted-foreground">
        {sections.map((section, index) => (
          // `scroll-mt` so a jump from the contents list doesn't put the
          // heading flush against the top of the viewport.
          <section key={section.id} id={section.id} className="scroll-mt-8">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              <span className="text-muted-foreground tabular-nums">
                {index + 1}.
              </span>{" "}
              {section.heading}
            </h2>
            <div className="mt-3 space-y-3">{section.body}</div>
          </section>
        ))}
      </div>

      <div className="mt-12 rounded-xl bg-card p-5 shadow-card">
        <h2 className="font-bold tracking-tight text-foreground">
          Ask us about this
        </h2>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          Questions about this page, a cancellation, or a privacy request all
          reach the same inbox: <LegalEmail />. Say which section you are asking
          about and we will answer it directly.
        </p>
      </div>

      <LegalFooter />
    </main>
  );
}

/** The same three links the landing page carries, so every page is a way out. */
export function LegalFooter() {
  return (
    <footer className="mt-16 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      <Link href="/" className="transition-colors hover:text-foreground">
        Home
      </Link>
      <span aria-hidden>·</span>
      <Link href="/terms" className="transition-colors hover:text-foreground">
        Terms
      </Link>
      <span aria-hidden>·</span>
      <Link href="/privacy" className="transition-colors hover:text-foreground">
        Privacy
      </Link>
    </footer>
  );
}

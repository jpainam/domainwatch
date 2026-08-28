import Image from "next/image";
import Link from "next/link";

import { Confirmation } from "@/components/marketing/confirmation";
import { Register } from "@/components/marketing/register";
import { WatchForm } from "@/components/marketing/watch-form";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ watched?: string; canceled?: string }>;
}) {
  const { watched, canceled } = await searchParams;

  return (
    // Centred while the page is short; once the register fills out, the column
    // simply grows past the fold.
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col items-center justify-center px-5 py-20">
      {/* `priority` because it sits above the fold and is the first thing
          the page draws; the intrinsic size is 2x the rendered box. */}
      <Image
        src="/images/icon.png"
        alt="Domainwatch"
        width={128}
        height={118}
        priority
        className="mb-6 h-16 w-auto"
      />

      <h1 className="text-center text-3xl text-balance sm:text-4xl">
        The domain you want is taken.
      </h1>
      <p className="mt-4 mb-10 text-center text-lg text-balance text-muted-foreground">
        We&rsquo;ll tell you the second it isn&rsquo;t.
      </p>

      {watched ? <Confirmation sessionId={watched} /> : null}

      {canceled ? (
        <p
          role="status"
          className="mx-auto mb-6 text-center text-sm text-muted-foreground"
        >
          No charge made. The domain&rsquo;s still yours to watch whenever.
        </p>
      ) : null}

      <WatchForm />

      <p className="max-w-md text-center text-sm text-balance text-muted-foreground">
        We&rsquo;ll email you if it expires, enters deletion, or becomes
        available.
      </p>

      <Register />

      <footer className="mt-20 text-center text-xs text-muted-foreground">
        <p>One domain, one year, five dollars. Cancel any time.</p>
        <nav className="mt-3 flex items-center justify-center gap-x-3">
          <Link
            href="/terms"
            className="transition-colors hover:text-foreground"
          >
            Terms
          </Link>
          <span aria-hidden>&middot;</span>
          <Link
            href="/privacy"
            className="transition-colors hover:text-foreground"
          >
            Privacy
          </Link>
        </nav>
      </footer>
    </main>
  );
}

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
      <h1 className="text-center text-4xl text-balance sm:text-5xl">
        Waiting for a domain?
      </h1>
      <p className="mt-4 mb-10 text-center text-lg text-balance text-muted-foreground">
        We&rsquo;ll watch it so you don&rsquo;t have to.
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
        One domain, one year, five dollars. Cancel any time.
      </footer>
    </main>
  );
}

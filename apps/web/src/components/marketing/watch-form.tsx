"use client";

import { useActionState } from "react";

import { startWatch, type WatchFormState } from "@/app/actions";
import { Button } from "@/components/ui/button";

const EMPTY: WatchFormState = {};

/**
 * The whole product, in one row: type a domain, go to Stripe.
 *
 * The action redirects to Checkout on success, so this only ever renders the
 * failure path — a bad domain, or Stripe not answering.
 */
export function WatchForm() {
  const [state, formAction, pending] = useActionState(startWatch, EMPTY);
  const errorId = state.error ? "domain-error" : undefined;

  return (
    <form action={formAction} className="mx-auto w-full max-w-xl">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          name="domain"
          defaultValue={state.domain}
          placeholder="mydreamdomain.com"
          autoComplete="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-label="Domain to watch"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={errorId}
          className="ease-haptic h-12 flex-1 rounded-[14px] border border-border bg-card px-4 text-base text-foreground shadow-card transition outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/25"
        />
        <Button type="submit" size="xl" disabled={pending}>
          {pending ? "Opening Stripe…" : "Watch for $5/year"}
        </Button>
      </div>

      {/*
        Reserved space, so an error appearing doesn't shove the page down.
        `aria-live` announces it without stealing focus from the field.
      */}
      <p
        id={errorId}
        role="alert"
        aria-live="polite"
        className="mt-3 min-h-5 text-sm text-destructive"
      >
        {state.error}
      </p>
    </form>
  );
}

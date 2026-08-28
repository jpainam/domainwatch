"use client";

import { Globe } from "lucide-react";
import { useActionState } from "react";

import { startWatch, type WatchFormState } from "@/app/actions";
import { Button } from "@/components/ui/button";

const EMPTY: WatchFormState = {};

/**
 * The whole product, in one column: type a domain, go to Stripe.
 *
 * The action redirects to Checkout on success, so this only ever renders the
 * failure path — a bad domain, or Stripe not answering.
 */
export function WatchForm() {
  const [state, formAction, pending] = useActionState(startWatch, EMPTY);
  const errorId = state.error ? "domain-error" : undefined;

  return (
    <form action={formAction} className="mx-auto w-full max-w-sm">
      <div className="relative">
        {/* Decorative: the field is already labelled, and the placeholder
            says what belongs in it. */}
        <Globe
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground/70"
        />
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
          className="ease-haptic h-11 w-full rounded-xl border border-border bg-card pr-4 pl-11 text-[0.9375rem] text-foreground shadow-card transition outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/25"
        />
      </div>

      {/* The button hugs its label rather than matching the field. Three
          full-width boxes stacked — field, button, register — read as one
          block of rectangles; letting this one shrink breaks the column. */}
      <div className="mt-3 flex justify-center">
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
        className="mt-3 min-h-5 text-center text-sm text-destructive"
      >
        {state.error}
      </p>
    </form>
  );
}

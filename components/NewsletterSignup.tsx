"use client";

import { useState, type FormEvent } from "react";

// Mailing-list signup block. Presentational copy (heading, blurb, labels,
// messages) comes from the Contentful "newsletterSignup" singleton and is
// passed in as plain props by whoever renders it (see app/page.tsx); the
// defaults below are the fail-safe when that entry isn't published yet, so the
// block always renders something sensible.
//
// On submit it POSTs the email to /api/newsletter, which adds the contact to
// EmailOctopus server-side (the API key never touches the browser).
interface NewsletterSignupProps {
  heading?: string;
  description?: string;
  emailPlaceholder?: string;
  buttonLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  consentText?: string;
}

const DEFAULTS = {
  heading: "JOIN THE LIST",
  description:
    "Community diary. Fashion, art, culture — straight to your inbox.",
  emailPlaceholder: "your@email.com",
  buttonLabel: "SIGN UP",
  successMessage: "You're on the list — thank you.",
  errorMessage: "Something went wrong. Please try again.",
  consentText: "",
};

type Status = "idle" | "loading" | "success" | "error";

export default function NewsletterSignup(props: NewsletterSignupProps) {
  const copy = { ...DEFAULTS, ...stripUndefined(props) };

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (res.ok && data.ok) {
        setStatus("success");
        setMessage(copy.successMessage);
        setEmail("");
        return;
      }

      setStatus("error");
      setMessage(
        data.error === "invalid_email"
          ? "Please enter a valid email address."
          : copy.errorMessage,
      );
    } catch {
      setStatus("error");
      setMessage(copy.errorMessage);
    }
  }

  return (
    <section className="bg-black text-ivoryWhite">
      <div className="mx-auto max-w-2xl px-[5.25vw] py-16 text-center sm:px-8 sm:py-20">
        <h2 className="text-3xl font-bold uppercase tracking-tight sm:text-4xl">
          {copy.heading}
        </h2>
        {copy.description && (
          <p className="mx-auto mt-4 max-w-prose text-sm opacity-80 sm:text-base">
            {copy.description}
          </p>
        )}

        {status === "success" ? (
          <p
            role="status"
            aria-live="polite"
            className="mt-8 text-base font-medium"
          >
            {message}
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              name="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={copy.emailPlaceholder}
              disabled={status === "loading"}
              className="flex-1 rounded-lg border border-ivoryWhite/40 bg-transparent px-4 py-2.5 text-sm text-ivoryWhite placeholder:text-ivoryWhite/50 focus:border-ivoryWhite focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex items-center justify-center rounded-lg border border-ivoryWhite bg-ivoryWhite px-8 py-2.5 text-sm font-bold uppercase tracking-wide text-black transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {status === "loading" ? "…" : copy.buttonLabel}
            </button>
          </form>
        )}

        {/* Error line (kept out of the success branch above). */}
        {status === "error" && (
          <p role="alert" aria-live="assertive" className="mt-3 text-sm text-brandRed">
            {message}
          </p>
        )}

        {copy.consentText && status !== "success" && (
          <p className="mx-auto mt-4 max-w-md text-[11px] leading-relaxed opacity-50">
            {copy.consentText}
          </p>
        )}
      </div>
    </section>
  );
}

/** Drop keys whose value is undefined so they don't clobber DEFAULTS. */
function stripUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}

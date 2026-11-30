"use client";

import { useState, type FormEvent } from "react";

// Compact, single-line mailing-list signup that sits inline in the footer's
// bottom row (between the nav links and the copyright line). It inherits the
// surrounding text colour (border-current / currentColor) and the footer's
// uppercase/tracking type, so the heading + button read as footer chrome while
// the email field is forced back to normal case. Copy comes from the Contentful
// "newsletterSignup" singleton; the defaults are the fail-safe when that entry
// isn't published.
//
// On submit it POSTs the email to /api/newsletter, which adds the contact to
// EmailOctopus server-side (the API key never touches the browser).
interface NewsletterSignupProps {
  heading?: string;
  emailPlaceholder?: string;
  buttonLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  className?: string;
}

const DEFAULTS = {
  heading: "",
  emailPlaceholder: "your@email.com",
  buttonLabel: "Join",
  successMessage: "You're on the list — thank you.",
  errorMessage: "Something went wrong. Please try again.",
};

type Status = "idle" | "loading" | "success" | "error";

export default function NewsletterSignup({
  className = "",
  ...props
}: NewsletterSignupProps) {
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
        // Count + attribute signups in GA4 → BigQuery → Metabase. gtag only
        // exists in production builds (GA is gated off locally/preview), so this
        // is a no-op in dev. The session's last-click source/campaign rides along
        // automatically, so Metabase can group signups by email campaign.
        const w = window as unknown as {
          gtag?: (...args: unknown[]) => void;
        };
        w.gtag?.("event", "newsletter_signup", { method: "footer" });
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
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      {copy.heading && (
        <span className="whitespace-nowrap text-xs font-bold uppercase tracking-wide">
          {copy.heading}
        </span>
      )}

      {status === "success" ? (
        <span
          role="status"
          aria-live="polite"
          className="text-xs normal-case tracking-normal opacity-80"
        >
          {message}
        </span>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex items-center gap-2 border-b border-current/30 focus-within:border-current"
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
            className="w-64 min-w-0 bg-transparent py-1 text-sm normal-case tracking-normal placeholder:uppercase placeholder:tracking-wide placeholder:opacity-40 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="shrink-0 text-xs font-medium uppercase tracking-wide transition-opacity hover:opacity-60 disabled:opacity-40"
          >
            {status === "loading" ? "…" : copy.buttonLabel}
          </button>
        </form>
      )}

      {status === "error" && (
        <span
          role="alert"
          aria-live="assertive"
          className="text-xs normal-case tracking-normal text-brandRed"
        >
          {message}
        </span>
      )}
    </div>
  );
}

/** Drop keys whose value is undefined so they don't clobber DEFAULTS. */
function stripUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}

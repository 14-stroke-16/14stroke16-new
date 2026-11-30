import { fetchEntry } from "./fetch";
import type { NewsletterSignup } from "./types";

/**
 * The newsletter-signup copy (singleton, content type: "newsletterSignup").
 * Editors control the heading, blurb, button label and messages in Contentful;
 * the form itself posts to /api/newsletter (EmailOctopus). Fail-safe: returns
 * null if the type/entry isn't present or published, so the form falls back to
 * its hardcoded defaults (see components/NewsletterSignup.tsx) and the site
 * never breaks during the rebuild.
 */
export async function getNewsletterSignup(
  preview = false,
): Promise<NewsletterSignup | null> {
  try {
    return await fetchEntry<NewsletterSignup>(
      { content_type: "newsletterSignup" },
      preview,
    );
  } catch {
    return null;
  }
}

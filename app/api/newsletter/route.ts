import { NextResponse } from "next/server";

// Newsletter signup → EmailOctopus (v2 API).
//
// The form (components/NewsletterSignup.tsx) POSTs { email } here; this
// server-only route adds the contact to the configured EmailOctopus list. The
// API key never reaches the browser — it lives only in the server env.
//
// EmailOctopus v2: PUT https://api.emailoctopus.com/lists/{id}/contacts is an
// UPSERT (create-or-update), so re-submitting an existing address just succeeds
// rather than erroring — no "already subscribed" edge case to handle.
// Docs: https://emailoctopus.com/api-documentation/v2
//
// Required env (set in .env.local locally AND in the Vercel dashboard):
//   EMAILOCTOPUS_API_KEY   – account API key (Settings → API, v2 key)
//   EMAILOCTOPUS_LIST_ID   – the list's ID (Lists → your list → Settings)
//
// Double opt-in: with CONTACT_STATUS = "subscribed" the address is added
// straight away (single opt-in). For GDPR-style double opt-in, turn double
// opt-in on for the list in EmailOctopus and change this to "pending" — then
// EmailOctopus emails a confirmation link, and the success copy should tell
// people to check their inbox.
const CONTACT_STATUS = "subscribed" as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const apiKey = process.env.EMAILOCTOPUS_API_KEY;
  const listId = process.env.EMAILOCTOPUS_LIST_ID;

  if (!apiKey || !listId) {
    console.error(
      "Newsletter: missing EMAILOCTOPUS_API_KEY or EMAILOCTOPUS_LIST_ID env var.",
    );
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }

  let email: unknown;
  try {
    ({ email } = await request.json());
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid_email" },
      { status: 400 },
    );
  }

  if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
    return NextResponse.json(
      { ok: false, error: "invalid_email" },
      { status: 400 },
    );
  }

  try {
    const res = await fetch(
      `https://api.emailoctopus.com/lists/${listId}/contacts`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email_address: email.trim(),
          status: CONTACT_STATUS,
        }),
      },
    );

    if (res.ok) {
      return NextResponse.json({ ok: true });
    }

    // 422 = EmailOctopus rejected the address (invalid/undeliverable).
    if (res.status === 422) {
      return NextResponse.json(
        { ok: false, error: "invalid_email" },
        { status: 400 },
      );
    }

    // Anything else (401 bad key, 404 bad list, 429 rate-limit, 5xx) is our
    // problem, not the visitor's — log it and show the generic error.
    const detail = await res.text().catch(() => "");
    console.error(
      `Newsletter: EmailOctopus ${res.status} ${res.statusText} — ${detail}`,
    );
    return NextResponse.json({ ok: false, error: "server" }, { status: 502 });
  } catch (err) {
    console.error("Newsletter: request to EmailOctopus failed —", err);
    return NextResponse.json({ ok: false, error: "server" }, { status: 502 });
  }
}

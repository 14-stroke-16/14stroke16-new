# Field Helpers — Contentful App

A small Contentful **App Framework** field editor with **two behaviours**, chosen per field assignment with the `mode` instance parameter:

1. **`autotitle`** — names an entry from a linked asset. Fills a short-text field (e.g. a `media` type's `internalTitle`) with the asset's title, falling back to its uploaded file name, so entries stop showing as *Untitled* in reference lists. Fills only when the field is empty, so an editor can still type a custom name (clear it to re-derive).
2. **`disable` / `hide`** (default) — **greys out (or hides)** a text field until another field on the same entry has a chosen value.

Generic and reusable: drop it on any short/long-text field in any content type and configure it per assignment with instance parameters.

**Current uses**
- `media` → `internalTitle`: `mode = autotitle`, `controllingField = asset` — self-naming media entries.
- `homepage` → `heroHeadline`: `mode = disable`, `controllingField = heroHeadlineSource`, `disableWhenValue = Article title` — greys the brand tagline out when it is ignored.

---

## How it behaves

### `autotitle`
- Watches the asset field named by `controllingField`. When it points at an asset **and this title is still empty**, it sets the title to the asset's `title` (else the uploaded `fileName`).
- **Fill-when-empty:** never overwrites a name an editor typed. Clearing the field re-derives it from the asset.
- Reading the asset uses `sdk.cma.asset.get`, so the installed app needs an **organization access grant** (approved in the Contentful UI at install time).

### `disable` / `hide`
- Watches the **controlling field**'s value live. When the condition isn't met it disables its own input (greyed) — or hides it, if `mode = hide`.
- **Never clears the value** — a greyed tagline is kept and applies again when the condition flips back.
- **Fails open:** if misconfigured (controlling field missing), it stays editable so no one gets locked out.
- Short-text fields render a single-line input; long-text fields render a textarea.

Instance parameters (set per field assignment):

| Param | Meaning | Example |
|---|---|---|
| `mode` | `autotitle`, `disable` (default) or `hide` | `autotitle` |
| `controllingField` | in `autotitle`: the **asset** field to read. Otherwise: the field ID that gates this one | `asset` / `heroHeadlineSource` |
| `disableWhenValue` | (disable/hide) comma-separated values that GREY OUT this field | `Article title` |
| `enableWhenValue` | (disable/hide) *alternative* — values that ENABLE it (everything else greys) | `Brand tagline` |

Use **either** `disableWhenValue` **or** `enableWhenValue`. For the hero, `disableWhenValue = Article title` is the right one (an unset source still shows the tagline, matching the site's logic).

---

## Local development

```bash
cd contentful-app
npm install
npm run dev     # serves on http://localhost:5173
```

Point the App Definition's URL at `http://localhost:5173` while developing; Contentful loads the app from there live.

Build for production:

```bash
npm run build   # type-checks, then outputs dist/
```

---

## One-time Contentful setup (needs Organization admin)

> **Important — org must match the space.** The App Definition must be created in the **same organization that owns the space** (the "14 Stroke 16" org). A definition created in a different org cannot be installed into this space (install returns `OrganizationAccessGrantRequired` / 404). Create and install the app while signed in as the account that administers that org.

### 1. Create the App Definition
**Organization settings → Apps → Create app.**
- **Name:** Field Helpers
- **App URL:** `http://localhost:5173` for dev. For production, use the hosted bundle (step 4).
- **Locations:** tick
  - *App configuration screen*
  - *Entry field* → allowed field types: **Short text** and **Long text**
- **Instance parameters:** add these (Entry field → Instance parameters):
  - `mode` — Short text (or Enumeration with values `autotitle`, `disable`, `hide`) — default `disable`
  - `controllingField` — Short text — required
  - `disableWhenValue` — Short text
  - `enableWhenValue` — Short text

### 2. Install it into the `sandbox` environment
From the app's page, **Install** to the space, choosing the `sandbox` environment. Approve the organization access grant when prompted (needed so `autotitle` can read assets).

### 3. Assign it to a field
- **Media auto-title:** Content model → `media` → `internalTitle` → **Appearance** → pick **Field Helpers**, then `mode = autotitle`, `controllingField = asset`.
- **Hero tagline:** Content model → `homepage` → `heroHeadline` → **Appearance** → **Field Helpers**, then `controllingField = heroHeadlineSource`, `disableWhenValue = Article title`, `mode = disable`.

(Claude can set these assignments via the Contentful MCP once the app definition exists in the right org — just share the app definition ID.)

### 4. Ship the hosted bundle (Contentful-hosted)
```bash
npm run build
npx @contentful/app-scripts upload --bundle-dir ./dist
```
Then set the App Definition to use the uploaded (hosted) bundle instead of localhost. (The `upload` CLI needs Node 22+ and a CMA token; or use the "Hosted by Contentful" upload in the app definition UI with a zip of `dist/`.)

---

## Limitations
- A field app **replaces** the field's built-in widget, so this renders a plain input/textarea. It is intended for short/long **text** fields, not rich text or references.
- `mode = hide` collapses the **input**, but Contentful still draws the field **label**. For a truly hidden field, remove it from the content type. `disable` (grey-out) is the recommended default.
- `autotitle` sets `internalTitle` only as the entry's Contentful label (displayField); it is **not** rendered on the site.

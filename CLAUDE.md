# 14STROKE16 — working notes for Claude

## Contentful: credentials & isolation (important)

This project's Contentful space is served by the **Contentful MCP server** configured in `.mcp.json`, already scoped to this space and the `sandbox` environment. All Contentful work in this repo MUST go through that MCP — it is the only credential proven to belong to the 14stroke16 organisation.

**Never use `~/.contentfulrc.json` for work in this repo.** That global file holds credentials for a *different, unrelated* Contentful organisation (not 14stroke16). The Contentful CLI and `@contentful/app-scripts` read it by default, so running them bare will silently act on the wrong org.

Rules:
- Prefer the MCP (`mcp__contentful__*`) for everything it can do — content types, entries, assets, editor interfaces, publishing.
- For any CLI / app-scripts / raw Management-API step the MCP can't do (e.g. deploying the App Framework app in `contentful-app/`), pass an **explicit 14stroke16 management token** (`--management-token`, or a repo-local `.contentfulrc.json` that is gitignored). Do **not** rely on the global file.
- Before any raw/CLI Contentful action, **verify the token's organisation first** (resolve it via the Management API `/organizations`) and abort if it is not the 14stroke16 org.

`.mcp.json` contains a live token — it is **not** committed, and must stay that way. This repo is public; never commit tokens, account emails, org IDs, or other internal infra details to tracked files.

# Keel Cloud — PRD (frozen)

Private-alpha control plane for hosting Keel apps.

## Product spine

- Open signup later; **invite-only alpha** now (codes + email allowlist)
- Any Keel site via presets: `minimal` | `api` | `app` | `saas`
- **MCP-first** AI (`keel-mcp` + Cloud token); browser chat later
- Chat/code hatch later; full **git + SQL export** anytime
- **1 Worker + 1 D1 per environment** (preview + prod = 2 Workers / 2 D1s per site)
- Control plane: Keel **`saas`** preset (this repo)
- Hosting: **your Cloudflare account**
- URLs: `app.keeljs.cloud` + `preview-*.keeljs.cloud` / `*.keeljs.cloud`
- Free: 1 site, all presets, no custom domain
- Pro via **Stripe** (team is the customer; price via `STRIPE_PRICE_PRO`)
- Custom domains: Pro unlock → CNAME + Workers Custom Domains attach
- BYOK via user’s IDE (no platform LLM bill)
- Secrets: dashboard vault → inject at deploy; never in git
- Abuse: ToS + report + manual takedown; design for auto-suspend
- Soft delete 30 days; pin Keel version at create

## Alpha MVP (in progress)

Invite → create from preset → **local git under `storage/sites`** → MCP/API token → preview/publish (**wrangler + D1 + Workers Custom Domains** when `CLOUDFLARE_*` set, else stub) → secrets → deploy logs → admin → export manifest.

Deferred: R2, teams invite product gates, gallery, status page, preview idle-sleep, browser chat.

Git host: private repos under a platform **GitHub org** via `GITHUB_TOKEN` + `GITHUB_ORG` — creates repo + push on site create; otherwise `file://` under `storage/sites`.

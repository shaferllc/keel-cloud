# Keel Cloud

Hosted control plane for Keel sites: invite-only alpha → preset → git → MCP → preview → publish.

## Domains (prod)

| Host | Role |
|------|------|
| `keeljs.com` | Framework marketing + docs |
| `app.keeljs.cloud` | This control plane |
| `preview-*.keeljs.cloud` / `*.keeljs.cloud` | Customer preview / prod sites |
| `keeljs.cloud` | SaaS landing / redirect |

## CI / deploy

GitHub Actions (`.github/workflows/ci.yml`):

| Trigger | Jobs |
|---------|------|
| PR / push | Install sibling `shaferllc/keel`, typecheck, test |
| Push to `main` / `master` | Same, then `wrangler deploy` |

Repo secrets required for deploy:

| Secret | Purpose |
|--------|---------|
| `CLOUDFLARE_API_TOKEN` | Workers deploy (same scopes as local `.env`) |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account |

Worker secrets (`APP_KEY`, `CLOUDFLARE_API_TOKEN` for customer deploys, Stripe, etc.) stay in the Cloudflare dashboard / `wrangler secret` — the Action only uploads the Worker bundle + `wrangler.jsonc` vars.

## Local

```bash
npm install
npm run migrate
npm run dev
```

Open http://localhost:3000

Default superuser emails: set `CLOUD_SUPERUSER_EMAILS` in `.env` (comma-separated). Those accounts get `/admin` after register/login.

### Alpha signup

Registration requires an **invite code** or **allowlisted email**. Seed an invite via admin after creating a superuser, or insert directly:

```bash
sqlite3 database.sqlite "INSERT INTO invite_codes (code, max_uses, uses) VALUES ('alpha', 100, 0);"
```

(Table exists after `npm run migrate`.)

## MCP / API

1. Create a token at `/tokens` (plaintext looks like `keel_<selector>.<verifier>`)
2. Paste the Cursor snippet from that page into `.cursor/mcp.json`
3. Reload MCP — with `KEEL_CLOUD_TOKEN` set, `keel_cloud_*` tools appear
4. Cloud HTTP API under `/api/v1/*` (Bearer token)

Typical agent loop: `keel_cloud_create_site` → edit `storage_path` →
`keel_cloud_set_secret` → `keel_cloud_preview` → `keel_cloud_publish` (confirm).

### `/api/v1` surface

| Method | Path | Notes |
|--------|------|-------|
| GET | `/me` | User + plan + team |
| GET | `/billing` | Plan / limits / owner |
| POST | `/billing/checkout` | Stripe Checkout URL (owner) |
| POST | `/billing/portal` | Customer Portal URL (owner) |
| GET/POST | `/sites` | List / create |
| GET | `/sites/:id` | Detail |
| POST | `/sites/:id/delete` | Soft-delete (`confirm: true`) |
| POST | `/sites/:id/restore` | Restore soft-deleted |
| POST | `/sites/:id/preview` | Preview deploy |
| POST | `/sites/:id/publish` | Production (`confirm: true`) |
| GET | `/sites/:id/deploys` | Deploy history |
| GET/PUT/DELETE | `/sites/:id/secrets` | List keys / upsert / delete (`?key=`) |
| PUT/DELETE | `/sites/:id/custom-domain` | Set (+ optional attach) / clear |
| GET | `/sites/:id/export` | Escape-hatch manifest |
| GET | `/sites/:id/export/sql` | `.sql` dump (`?env=local\|preview\|production`) |

The token binds to the user's **first team**.
## Alpha status

| Piece | Status |
|-------|--------|
| Invite gate + admin | Done |
| Sites from presets | Done — copies template to `storage/sites/{slug}` |
| Local git per site | Done (`file://…/.git`; GitHub org when configured) |
| Secrets vault | Done (encrypt at rest; inject via wrangler when CF set) |
| Preview/Publish | Stub without CF creds; **real wrangler + D1** when `CLOUDFLARE_*` set |
| Hostname routes | **Workers Custom Domains** after deploy (`preview-{slug}.sites…` / `{slug}.sites…`) |
| SQL dump export | Done — local / preview D1 / production D1 `.sql` downloads |
| Cloud MCP tools in `keel-mcp` | Done — full `keel_cloud_*` surface (sites, secrets, domains, billing, export) |
| Stripe Pro | Done — team billing at `/billing`; set `STRIPE_*` + `STRIPE_PRICE_PRO` |
| Custom domains | Done — Pro-only; CNAME + Workers Custom Domains attach |
| GitHub org git | Optional — set `GITHUB_TOKEN` + `GITHUB_ORG`; private repo per site |

### GitHub org git

Create a dedicated org ([keel-js](https://github.com/keel-js)). Use a PAT (or later a GitHub App) that can create private repos in that org. Set:

```
GITHUB_TOKEN=…
GITHUB_ORG=keel-js
```

Site create then opens `org/{slug}`, pushes `main`, and stores the clone/HTML URLs. Without these, alpha keeps local git under `storage/sites/{slug}`.

### Stripe Pro

1. Create a Stripe Product/Price for Keel Cloud Pro → set `STRIPE_PRICE_PRO=price_…`
2. Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY`
3. Webhook endpoint: `POST /billing/webhook/stripe` (subscription + checkout events)
4. Team owners upgrade at `/billing`; Customer Portal manages cancel/card

Free = `CLOUD_FREE_SITE_LIMIT` (default 1). Pro = `CLOUD_PRO_SITE_LIMIT` (`0` = unlimited) + custom domains.

### Custom domains (Pro)

On a site page: save hostname → CNAME to `{slug}.keeljs.cloud` → **Attach now**. The customer zone must exist on the same Cloudflare account as Keel Cloud. Publish also re-attaches when a custom hostname is set.

### Cloudflare deploy

Set in `.env`:

```
CLOUDFLARE_ACCOUNT_ID=…
CLOUDFLARE_API_TOKEN=…   # Workers Scripts Edit + D1 Edit + Workers Domains + Zone DNS Edit
CLOUDFLARE_SITES_ZONE_ID=…  # optional pin; else looks up CLOUD_SITES_DOMAIN
```

One-time: ensure `keeljs.cloud` is a zone on the same Cloudflare account (Workers Custom Domains creates per-hostname DNS — Universal SSL covers `*.keeljs.cloud`).

Then Preview/Publish will create D1 (for api/app/saas), patch `wrangler.jsonc`, `css:build`, `wrangler deploy`, migrate, inject secrets, and **attach the hostname** to the Worker.

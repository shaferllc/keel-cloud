# Keel Cloud

Hosted control plane for Keel sites: invite-only alpha → preset → git → MCP → preview → publish.

## Domains (prod)

| Host | Role |
|------|------|
| `keeljs.com` | Framework marketing + docs |
| `app.keeljs.cloud` | This control plane |
| `*.sites.keeljs.cloud` | Customer sites |
| `keeljs.cloud` | SaaS landing / redirect |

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

1. Create a token at `/tokens`
2. Configure `keel-mcp` with `KEEL_CLOUD_TOKEN` + `KEEL_CLOUD_URL`
3. Cloud HTTP API under `/api/v1/*` (Bearer token)

Cloud MCP tools in the framework package are next (token present → tools appear).

## Alpha status

| Piece | Status |
|-------|--------|
| Invite gate + admin | Done |
| Sites from presets | Done (metadata) |
| Secrets vault | Done (encrypt at rest) |
| Preview/Publish | Stub deploys (CF Worker API next) |
| Git host (Forgejo/Gitea) | Stub URL |
| Real Worker + D1 provisioning | Not yet |
| SQL dump export | Manifest only for now |

See [PRD.md](./PRD.md) for the frozen product decisions.

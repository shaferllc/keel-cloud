## Learned User Preferences

- Wants Keel Cloud as an open-signup SaaS where anyone can use AI to build any Keel site/app and deploy under the platform (not a brochure/Wix-only product).
- Prefers MCP-first AI (`keel-mcp` + Cloud token); browser chat later over the same tools. BYOK via the user’s IDE.
- Prefers full export of generated apps anytime as real Keel projects (git + SQL); SQL dump and export trust over git-host polish.
- Prefers personal accounts by default, with teams created when sharing is needed.
- Private alpha (invite codes + email allowlist) before public beta.
- Next product priority after Stripe Pro + custom domains + GitHub org git: gallery / status / browser chat.
- Cloud UI should stay in the keeljs.com visual family (paper drafting system, Fraunces + JetBrains Mono) with Cloud-specific harbor/product chrome — not a separate brand skin.
- Prefer extracting reusable control-plane building blocks into Keel packages (`hosting`, `gates`, billing portal, etc.) over growing one-off copies in `keel-cloud`.

## Learned Workspace Facts

- `keel-cloud` is the hosted control plane (Keel `saas` preset) for Keel Cloud; sibling repos include `keel`, `keel-site`, `keel-app`.
- Keel is a TypeScript framework for Node.js and Cloudflare Workers (`@shaferllc/keel`, `create-keeljs`) with presets: `minimal`, `api`, `app`, `saas`.
- Domains: `keeljs.com` = framework docs; `app.keeljs.cloud` / `keeljs.cloud` = control plane; customer sites on `preview-{slug}.keeljs.cloud` / `{slug}.keeljs.cloud` via Workers Custom Domains (not `*.sites.keeljs.cloud` — Free Universal SSL does not cover that nested wildcard).
- Site isolation: two Workers + two D1s per site (`kc-preview-{slug}` / `kc-{slug}`); free tier = 1 site.
- Start flow: pick a Keel preset, customize via MCP; pin Keel version at create.
- Ship loop: preview freely; publish requires confirm; Owner/Admin publish when teams share. Site detail is the primary product surface (deploy status, logs, secrets, export).
- Alpha: invite codes + email allowlist via `@shaferllc/keel/gates`; Stripe Pro bills the team (`/billing`); custom domains are Pro-only. Hosting helpers (`@shaferllc/keel/hosting`) cover CF client, SQL dump, hostname utils, secrets encryption. `keel-mcp` registers full `keel_cloud_*` tools when `KEEL_CLOUD_TOKEN` is set (sites, secrets, domains, billing, export). Site git: private repos under a platform GitHub org (`GITHUB_TOKEN` + `GITHUB_ORG`) — else local `file://`. Auth/app CSS is owned by Cloud (`resources/css/app.css`), not the framework.
- CI: GitHub Actions runs tests on PRs/pushes and `wrangler deploy` on `main`/`master` (needs `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`).

import Layout from "../layout.js";

type Site = {
  id: number;
  name: string;
  slug: string;
  preset: string;
  status: string;
  keel_version: string;
  git_url: string | null;
  storage_path: string | null;
  preview_hostname: string | null;
  prod_hostname: string | null;
  preview_hostname_status: string | null;
  prod_hostname_status: string | null;
  preview_d1_database_id: string | null;
  prod_d1_database_id: string | null;
  custom_hostname: string | null;
  custom_hostname_status: string | null;
};

type Deploy = {
  id: number;
  environment: string;
  status: string;
  commit_sha: string | null;
  logs: string | null;
  error: string | null;
  created_at: string | null;
};

type DnsHint = {
  type: string;
  name: string;
  target: string;
  note: string;
};

function hostBadge(status: string | null) {
  if (status === "ready") return "kc-badge kc-badge-ready";
  if (status === "pending") return "kc-badge kc-badge-preview";
  return "kc-badge";
}

function HostRow({
  label,
  hostname,
  status,
}: {
  label: string;
  hostname: string | null;
  status: string | null;
}) {
  return (
    <div>
      <dt class="kc-kicker !text-[0.65rem]">{label}</dt>
      <dd class="mt-1.5 text-sm">
        {hostname ? (
          status === "ready" ? (
            <a
              class="font-semibold text-[var(--color-harbor-deep)] underline underline-offset-2"
              href={`https://${hostname}`}
              target="_blank"
              rel="noreferrer"
            >
              {hostname}
            </a>
          ) : (
            <span class="kc-mono text-xs">{hostname}</span>
          )
        ) : (
          <span class="text-[var(--color-muted)]">—</span>
        )}{" "}
        <span class={`${hostBadge(status)} ml-1`}>{status ?? "unset"}</span>
      </dd>
    </div>
  );
}

function deployBadge(environment: string, status: string) {
  if (status === "failed") return "kc-badge";
  if (environment === "production") return "kc-badge kc-badge-live";
  return "kc-badge kc-badge-preview";
}

export default function SiteShow({
  site,
  deploys,
  secretKeys,
  plan,
  canCustomDomain,
  dns,
  flash,
  error,
}: {
  site: Site;
  deploys: Deploy[];
  secretKeys: string[];
  plan: "free" | "pro";
  canCustomDomain: boolean;
  dns: DnsHint | null;
  flash: string | null;
  error: string | null;
}) {
  return (
    <Layout title={site.name}>
      <main class="kc-page kc-corners">
        <div class="kc-page-feet" aria-hidden="true">
          <span />
          <span />
        </div>

        <span class="kc-watermark" aria-hidden="true">
          {site.slug.slice(0, 2).toUpperCase()}
        </span>

        <div class="relative z-10 flex flex-wrap items-start justify-between gap-6">
          <div class="kc-rise min-w-0">
            <p class="kc-kicker">{site.slug}</p>
            <h1 class="kc-display mt-3 text-[clamp(2.4rem,5vw,3.75rem)]">{site.name}</h1>
            <span class="kc-rule" aria-hidden="true" />
            <p class="mt-4 flex flex-wrap items-center gap-2 text-sm text-[var(--color-muted)]">
              <span class="kc-badge">{site.preset}</span>
              <span class="kc-badge">Keel {site.keel_version}</span>
              <span class={site.status === "live" ? "kc-badge kc-badge-live" : "kc-badge"}>
                {site.status}
              </span>
              {plan === "pro" ? <span class="kc-badge kc-badge-pro">Pro</span> : null}
            </p>
          </div>
          <div class="kc-rise kc-rise-delay-1 flex flex-wrap gap-2">
            <form method="post" action={`/sites/${site.id}/preview`}>
              <button class="kc-btn kc-btn-ghost" type="submit">
                Deploy preview
              </button>
            </form>
            <form method="post" action={`/sites/${site.id}/publish`}>
              <input type="hidden" name="confirm" value="1" />
              <button class="kc-btn kc-btn-signal" type="submit">
                Publish
              </button>
            </form>
          </div>
        </div>

        {error ? <p class="kc-flash kc-flash-error relative z-10 mt-6">{error}</p> : null}
        {flash ? <p class="kc-flash kc-flash-ok relative z-10 mt-6">{flash}</p> : null}

        <section class="relative z-10 mt-10 grid gap-6 lg:grid-cols-2">
          <div class="kc-panel kc-rise kc-rise-delay-2 p-6">
            <div class="kc-section-label">
              <h2 class="kc-display text-xl">URLs</h2>
            </div>
            <dl class="mt-2 space-y-4">
              <HostRow
                label="Preview"
                hostname={site.preview_hostname}
                status={site.preview_hostname_status}
              />
              <HostRow label="Production" hostname={site.prod_hostname} status={site.prod_hostname_status} />
              <HostRow
                label="Custom"
                hostname={site.custom_hostname}
                status={site.custom_hostname_status}
              />
              <div>
                <dt class="kc-kicker !text-[0.65rem]">Git</dt>
                <dd class="mt-1 break-all kc-mono text-xs text-[var(--color-muted)]">
                  {site.git_url ?? "—"}
                </dd>
              </div>
              <div>
                <dt class="kc-kicker !text-[0.65rem]">Storage</dt>
                <dd class="mt-1 break-all kc-mono text-xs text-[var(--color-muted)]">
                  {site.storage_path ?? "—"}
                </dd>
              </div>
              <div>
                <dt class="kc-kicker !text-[0.65rem]">D1 · preview / prod</dt>
                <dd class="mt-1 break-all kc-mono text-xs text-[var(--color-muted)]">
                  {site.preview_d1_database_id ?? "—"} / {site.prod_d1_database_id ?? "—"}
                </dd>
              </div>
            </dl>
            <div class="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--color-line)] pt-4 text-sm">
              <a
                class="font-semibold text-[var(--color-harbor-deep)] underline underline-offset-2"
                href={`/sites/${site.id}/export`}
              >
                Export manifest
              </a>
              <a class="underline underline-offset-2" href={`/sites/${site.id}/export/sql?env=local`}>
                SQL local
              </a>
              <a class="underline underline-offset-2" href={`/sites/${site.id}/export/sql?env=preview`}>
                SQL preview
              </a>
              <a
                class="underline underline-offset-2"
                href={`/sites/${site.id}/export/sql?env=production`}
              >
                SQL prod
              </a>
            </div>
          </div>

          <div class="kc-panel kc-rise kc-rise-delay-3 p-6">
            <div class="kc-section-label">
              <h2 class="kc-display text-xl">Secrets</h2>
            </div>
            <p class="text-sm text-[var(--color-muted)]">
              Encrypted at rest. Never in git or this UI.
            </p>
            <ul class="mt-4 space-y-1.5 text-sm">
              {secretKeys.length === 0 ? (
                <li class="text-[var(--color-muted)]">None yet.</li>
              ) : (
                secretKeys.map((k) => (
                  <li class="kc-mono text-xs before:mr-2 before:text-[var(--color-harbor)] before:content-['▸']">
                    {k}
                  </li>
                ))
              )}
            </ul>
            <form method="post" action={`/sites/${site.id}/secrets`} class="mt-5 flex flex-col gap-3">
              <label class="kc-label">
                Key
                <input class="kc-input kc-mono" name="key" placeholder="KEY" required />
              </label>
              <label class="kc-label">
                Value
                <input class="kc-input" name="value" type="password" placeholder="Value" required />
              </label>
              <button class="kc-btn kc-btn-ghost self-start" type="submit">
                Save secret
              </button>
            </form>
          </div>
        </section>

        <section class="kc-panel kc-panel-signal kc-rise kc-rise-delay-4 relative z-10 mt-6 p-6">
          <div class="kc-section-label">
            <h2 class="kc-display text-xl">Custom domain</h2>
          </div>
          {canCustomDomain ? (
            <>
              <p class="max-w-2xl text-sm text-[var(--color-muted)]">
                Production only. CNAME to the platform hostname, then attach — the zone must live on
                the Keel Cloud Cloudflare account.
              </p>
              <form
                method="post"
                action={`/sites/${site.id}/custom-domain`}
                class="mt-5 flex flex-wrap gap-2"
              >
                <input
                  class="kc-input max-w-md flex-1 kc-mono"
                  name="hostname"
                  placeholder="app.example.com"
                  value={site.custom_hostname ?? ""}
                  required
                />
                <button class="kc-btn kc-btn-ghost" type="submit">
                  Save hostname
                </button>
              </form>
              {dns ? (
                <div class="kc-well mt-5">
                  <p class="kc-kicker">DNS</p>
                  <p class="mt-2 kc-mono text-xs md:text-sm">
                    {dns.type} {dns.name} → {dns.target}
                  </p>
                  <p class="mt-2 text-sm text-[var(--color-muted)]">{dns.note}</p>
                  <div class="mt-4 flex flex-wrap gap-2">
                    <form method="post" action={`/sites/${site.id}/custom-domain/attach`}>
                      <button class="kc-btn kc-btn-harbor" type="submit">
                        Attach now
                      </button>
                    </form>
                    <form method="post" action={`/sites/${site.id}/custom-domain/clear`}>
                      <button class="kc-btn kc-btn-ghost" type="submit">
                        Clear
                      </button>
                    </form>
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <p class="text-sm text-[var(--color-muted)]">
              Custom domains unlock on Pro.{" "}
              <a
                class="font-semibold text-[var(--color-harbor-deep)] underline underline-offset-2"
                href="/billing"
              >
                Upgrade
              </a>
              .
            </p>
          )}
        </section>

        <section class="relative z-10 mt-10">
          <div class="kc-section-label">
            <h2 class="kc-display text-xl">Recent deploys</h2>
          </div>
          <ul class="kc-list mt-2">
            {deploys.length === 0 ? (
              <li class="px-5 py-8 text-sm text-[var(--color-muted)]">No deploys yet.</li>
            ) : (
              deploys.map((d) => (
                <li class="px-5 py-4">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span class="flex flex-wrap items-center gap-2 font-semibold">
                      <span class={deployBadge(d.environment, d.status)}>
                        {d.environment}
                      </span>
                      {d.status}
                    </span>
                    <span class="kc-mono text-xs text-[var(--color-muted)]">{d.commit_sha}</span>
                  </div>
                  {d.logs ? <pre class="kc-code kc-code-scroll mt-3">{d.logs}</pre> : null}
                  {d.error ? <p class="mt-2 text-sm text-[var(--color-danger)]">{d.error}</p> : null}
                </li>
              ))
            )}
          </ul>
        </section>

        <div class="relative z-10 mt-12 flex flex-wrap items-end justify-between gap-4">
          <form method="post" action={`/sites/${site.id}/delete`}>
            <button class="kc-btn-danger" type="submit">
              Soft-delete site
            </button>
          </form>
          <p class="kc-meta-bar !mt-0 !border-0 !pt-0">
            <span>preview freely</span>
            <span>publish with confirm</span>
          </p>
        </div>
      </main>
    </Layout>
  );
}

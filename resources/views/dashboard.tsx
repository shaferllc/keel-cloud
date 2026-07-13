import Layout from "./layout.js";

type SiteCard = {
  id: number;
  name: string;
  slug: string;
  preset: string;
  status: string;
  prod_hostname: string | null;
  custom_hostname: string | null;
};

type DeletedCard = {
  id: number;
  name: string;
  slug: string;
  deleted_at: string | null;
};

function statusBadge(status: string) {
  if (status === "live") return "kc-badge kc-badge-live";
  return "kc-badge";
}

export default function Dashboard({
  name,
  twoFactor,
  isAdmin,
  plan,
  sites,
  deletedSites,
  siteLimit,
}: {
  name: string;
  twoFactor: boolean;
  isAdmin: boolean;
  plan: "free" | "pro";
  sites: SiteCard[];
  deletedSites: DeletedCard[];
  siteLimit: number;
}) {
  const first = name.split(" ")[0] ?? name;
  const atLimit = sites.length >= siteLimit && Number.isFinite(siteLimit);

  return (
    <Layout title="Dashboard">
      <main class="kc-page kc-corners">
        <div class="kc-page-feet" aria-hidden="true">
          <span />
          <span />
        </div>

        <span class="kc-watermark" aria-hidden="true">
          0{Math.min(sites.length, 9)}
        </span>

        <div class="relative z-10 flex flex-wrap items-end justify-between gap-8">
          <div class="kc-rise max-w-xl">
            <p class="kc-kicker">Control plane</p>
            <h1 class="kc-display mt-3 text-[clamp(2.6rem,6vw,4.25rem)]">
              Hello, {first}.
            </h1>
            <span class="kc-rule" aria-hidden="true" />
            <p class="mt-5 text-[1.05rem] leading-relaxed text-[var(--color-muted)]">
              {sites.length === 0
                ? "Create your first Keel site — pick a preset, wire keel-mcp, then preview."
                : `${sites.length} site${sites.length === 1 ? "" : "s"} on this team. Preview freely; publish with intent.`}
            </p>
            <div class="mt-5 flex flex-wrap items-center gap-2">
              <span class={plan === "pro" ? "kc-badge kc-badge-pro" : "kc-badge"}>
                {plan === "pro" ? "Pro" : "Free"}
              </span>
              <span class="kc-badge">
                {sites.length}/{Number.isFinite(siteLimit) ? siteLimit : "∞"} sites
              </span>
              {twoFactor ? <span class="kc-badge">2FA</span> : null}
              {isAdmin ? (
                <a class="kc-badge hover:opacity-80" href="/admin">
                  Admin
                </a>
              ) : null}
            </div>
          </div>
          {atLimit ? (
            <a class="kc-btn kc-btn-harbor kc-rise kc-rise-delay-1" href="/billing">
              Upgrade for more sites
            </a>
          ) : (
            <a class="kc-btn kc-btn-signal kc-rise kc-rise-delay-1" href="/sites/new">
              New site
            </a>
          )}
        </div>

        <ul class="kc-list kc-rise kc-rise-delay-2 relative z-10 mt-12">
          {sites.length === 0 ? (
            <li class="px-8 py-16 text-center">
              <p class="kc-display text-3xl">No berths yet</p>
              <p class="mx-auto mt-3 max-w-md text-[var(--color-muted)]">
                minimal · api · app · saas — scaffold a preset, shape it with MCP, export anytime.
              </p>
              <div class="mt-8 flex flex-wrap justify-center gap-3">
                <a class="kc-btn kc-btn-primary" href="/sites/new">
                  Create a site
                </a>
                <a class="kc-btn kc-btn-ghost" href="/tokens">
                  Wire keel-mcp
                </a>
              </div>
            </li>
          ) : (
            sites.map((site, i) => (
              <li class="flex flex-wrap items-center justify-between gap-4 px-5 py-5">
                <div class="flex min-w-0 items-start gap-4">
                  <span class="kc-mono mt-1 text-xs text-[var(--color-line)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <a
                        class="truncate text-lg font-bold tracking-tight hover:text-[var(--color-harbor-deep)]"
                        href={`/sites/${site.id}`}
                      >
                        {site.name}
                      </a>
                      <span class={statusBadge(site.status)}>{site.status}</span>
                    </div>
                    <p class="mt-1.5 truncate text-sm text-[var(--color-muted)]">
                      <span class="kc-mono text-xs">{site.slug}</span>
                      {" · "}
                      {site.preset}
                      {site.custom_hostname
                        ? ` · ${site.custom_hostname}`
                        : site.prod_hostname
                          ? ` · ${site.prod_hostname}`
                          : ""}
                    </p>
                  </div>
                </div>
                <a class="kc-btn kc-btn-ghost shrink-0" href={`/sites/${site.id}`}>
                  Open
                </a>
              </li>
            ))
          )}
        </ul>

        {deletedSites.length > 0 ? (
          <section class="relative z-10 mt-12">
            <div class="kc-section-label">
              <h2 class="kc-display text-xl">Recently deleted</h2>
            </div>
            <p class="text-sm text-[var(--color-muted)]">Restorable for ~30 days.</p>
            <ul class="kc-list mt-3">
              {deletedSites.map((site) => (
                <li class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                  <div>
                    <p class="font-semibold">{site.name}</p>
                    <p class="kc-mono text-xs text-[var(--color-muted)]">
                      {site.slug}
                      {site.deleted_at ? ` · ${site.deleted_at}` : ""}
                    </p>
                  </div>
                  <form method="post" action={`/sites/${site.id}/restore`}>
                    <button class="kc-btn kc-btn-ghost" type="submit">
                      Restore
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div class="kc-rise kc-rise-delay-3 relative z-10 mt-10 flex flex-wrap gap-6 text-sm font-semibold text-[var(--color-muted)]">
          <a
            class="underline decoration-[var(--color-fog)] underline-offset-4 hover:text-[var(--color-ink)]"
            href="/tokens"
          >
            API tokens / MCP
          </a>
          <a
            class="underline decoration-[var(--color-fog)] underline-offset-4 hover:text-[var(--color-ink)]"
            href="/billing"
          >
            Billing
          </a>
          <a
            class="underline decoration-[var(--color-fog)] underline-offset-4 hover:text-[var(--color-ink)]"
            href="/teams"
          >
            Teams
          </a>
          <a
            class="underline decoration-[var(--color-fog)] underline-offset-4 hover:text-[var(--color-ink)]"
            href="/terms"
          >
            Terms
          </a>
        </div>

        <p class="kc-meta-bar relative z-10">
          <span>app.keeljs.cloud</span>
          <span>α · byok · mcp-first</span>
        </p>
      </main>
    </Layout>
  );
}

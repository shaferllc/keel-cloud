import Layout from "../layout.js";

function statusBadge(status: string) {
  if (status === "live") return "kc-badge kc-badge-live";
  return "kc-badge";
}

export default function SitesIndex({
  sites,
}: {
  sites: Array<{
    id: number;
    name: string;
    slug: string;
    preset: string;
    status: string;
    prod_hostname: string | null;
    custom_hostname?: string | null;
  }>;
  teamId: number | null;
}) {
  return (
    <Layout title="Sites">
      <main class="kc-page kc-corners">
        <div class="kc-page-feet" aria-hidden="true">
          <span />
          <span />
        </div>

        <span class="kc-watermark" aria-hidden="true">
          Fleet
        </span>

        <div class="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div class="kc-rise">
            <p class="kc-kicker">Fleet</p>
            <h1 class="kc-display mt-3 text-[clamp(2.4rem,5vw,3.75rem)]">Sites</h1>
            <span class="kc-rule" aria-hidden="true" />
          </div>
          <a class="kc-btn kc-btn-signal kc-rise kc-rise-delay-1" href="/sites/new">
            New site
          </a>
        </div>

        <ul class="kc-list kc-rise kc-rise-delay-2 relative z-10 mt-10">
          {sites.length === 0 ? (
            <li class="px-8 py-14 text-center">
              <p class="kc-display text-2xl">No berths yet</p>
              <p class="mx-auto mt-2 max-w-sm text-sm text-[var(--color-muted)]">
                Pick a preset and open a slip.
              </p>
              <a class="kc-btn kc-btn-primary mt-6" href="/sites/new">
                Create a site
              </a>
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

        <p class="kc-meta-bar relative z-10">
          <span>*.keeljs.cloud</span>
          <span>preview → publish</span>
        </p>
      </main>
    </Layout>
  );
}

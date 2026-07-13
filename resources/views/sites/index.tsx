import Layout from "../layout.js";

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
      <main class="kc-page">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="kc-kicker">Fleet</p>
            <h1 class="kc-display mt-2 text-4xl">Sites</h1>
          </div>
          <a class="kc-btn kc-btn-signal" href="/sites/new">
            New site
          </a>
        </div>
        <ul class="kc-list mt-8">
          {sites.length === 0 ? (
            <li class="px-5 py-10 text-[var(--color-muted)]">No sites yet.</li>
          ) : (
            sites.map((site) => (
              <li class="px-5 py-4">
                <a class="font-semibold hover:text-[var(--color-harbor-deep)]" href={`/sites/${site.id}`}>
                  {site.name}
                </a>
                <p class="mt-1 text-sm text-[var(--color-muted)]">
                  <span class="kc-mono text-xs">{site.slug}</span> · {site.preset} · {site.status}
                </p>
              </li>
            ))
          )}
        </ul>
      </main>
    </Layout>
  );
}

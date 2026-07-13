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
}: {
  name: string;
  twoFactor: boolean;
  isAdmin: boolean;
  plan: "free" | "pro";
  sites: SiteCard[];
}) {
  const first = name.split(" ")[0] ?? name;

  return (
    <Layout title="Dashboard">
      <main class="kc-page">
        <div class="flex flex-wrap items-end justify-between gap-6">
          <div class="kc-rise">
            <p class="kc-kicker">Control plane</p>
            <h1 class="kc-display mt-2 text-4xl md:text-5xl">Hello, {first}.</h1>
            <p class="mt-3 max-w-xl text-[var(--color-muted)]">
              {sites.length === 0
                ? "Create your first Keel site — pick a preset, then shape it with keel-mcp."
                : `${sites.length} site${sites.length === 1 ? "" : "s"} on this team. Preview freely; publish with intent.`}
            </p>
            <div class="mt-4 flex flex-wrap items-center gap-2">
              <span class={plan === "pro" ? "kc-badge kc-badge-pro" : "kc-badge"}>
                {plan === "pro" ? "Pro" : "Free"}
              </span>
              {twoFactor ? <span class="kc-badge">2FA</span> : null}
              {isAdmin ? (
                <a class="kc-badge hover:opacity-80" href="/admin">
                  Admin
                </a>
              ) : null}
            </div>
          </div>
          <a class="kc-btn kc-btn-signal kc-rise kc-rise-delay-1" href="/sites/new">
            New site
          </a>
        </div>

        <ul class="kc-list kc-rise kc-rise-delay-2 mt-10">
          {sites.length === 0 ? (
            <li class="px-6 py-12 text-center">
              <p class="kc-display text-2xl">No sites yet</p>
              <p class="mt-2 text-sm text-[var(--color-muted)]">
                minimal · api · app · saas — start with a preset, export anytime.
              </p>
              <a class="kc-btn kc-btn-primary mt-6" href="/sites/new">
                Create a site
              </a>
            </li>
          ) : (
            sites.map((site) => (
              <li class="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[var(--color-paper)]">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <a class="truncate text-base font-semibold hover:text-[var(--color-harbor-deep)]" href={`/sites/${site.id}`}>
                      {site.name}
                    </a>
                    <span class={statusBadge(site.status)}>{site.status}</span>
                  </div>
                  <p class="mt-1 truncate text-sm text-[var(--color-muted)]">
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
                <a class="kc-btn kc-btn-ghost shrink-0" href={`/sites/${site.id}`}>
                  Open
                </a>
              </li>
            ))
          )}
        </ul>

        <div class="kc-rise kc-rise-delay-3 mt-8 flex flex-wrap gap-4 text-sm text-[var(--color-muted)]">
          <a class="underline underline-offset-4 hover:text-[var(--color-ink)]" href="/tokens">
            API tokens / MCP
          </a>
          <a class="underline underline-offset-4 hover:text-[var(--color-ink)]" href="/billing">
            Billing
          </a>
          <a class="underline underline-offset-4 hover:text-[var(--color-ink)]" href="/teams">
            Teams
          </a>
        </div>
      </main>
    </Layout>
  );
}

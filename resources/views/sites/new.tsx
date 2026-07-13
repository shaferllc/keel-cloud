import Layout from "../layout.js";

const presetCopy: Record<string, string> = {
  minimal: "Static-friendly Worker — start here",
  api: "JSON API + D1",
  app: "Full app surface",
  saas: "Accounts, teams, billing",
};

export default function SiteNew({
  presets,
  error,
  atLimit,
}: {
  presets: string[];
  error: string | null;
  atLimit?: boolean;
}) {
  return (
    <Layout title="New site">
      <main class="kc-page kc-page-narrow kc-corners">
        <div class="kc-page-feet" aria-hidden="true">
          <span />
          <span />
        </div>

        <span class="kc-watermark" aria-hidden="true">
          New
        </span>

        <div class="relative z-10">
          <p class="kc-kicker kc-rise">Scaffold</p>
          <h1 class="kc-display kc-rise kc-rise-delay-1 mt-3 text-[clamp(2.4rem,5vw,3.5rem)]">
            New site
          </h1>
          <span class="kc-rule" aria-hidden="true" />
          <p class="kc-rise kc-rise-delay-2 mt-4 text-[var(--color-muted)]">
            Pick a Keel preset. After create: wire{" "}
            <span class="kc-mono text-sm">keel-mcp</span>, edit source, preview, then publish.
          </p>

          {error && <p class="kc-flash kc-flash-error kc-rise mt-6">{error}</p>}

          {atLimit ? (
            <div class="kc-well kc-rise mt-8">
              <p class="font-semibold">You’re at your site limit.</p>
              <p class="mt-2 text-sm text-[var(--color-muted)]">
                Free includes one site. Upgrade to Pro for more berths and custom domains.
              </p>
              <a class="kc-btn kc-btn-harbor mt-4" href="/billing">
                View billing
              </a>
            </div>
          ) : (
            <form method="post" action="/sites" class="kc-panel kc-rise kc-rise-delay-3 mt-8 space-y-6 p-6">
              <label class="kc-label">
                Name
                <input class="kc-input" name="name" placeholder="My app" required />
              </label>
              <fieldset>
                <legend class="kc-label mb-3">Preset</legend>
                <div class="grid gap-2 sm:grid-cols-2">
                  {presets.map((p, i) => (
                    <label class="kc-choice">
                      <input
                        type="radio"
                        name="preset"
                        value={p}
                        checked={i === 0 ? true : undefined}
                      />
                      <span>
                        <span class="block font-semibold tracking-tight">{p}</span>
                        <span class="mt-0.5 block text-xs text-[var(--color-muted)]">
                          {presetCopy[p] ?? "Keel preset"}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <ol class="list-decimal space-y-1 pl-5 text-sm text-[var(--color-muted)]">
                <li>Create scaffolds under storage/sites</li>
                <li>
                  Open <span class="kc-mono text-xs">/tokens</span> for MCP
                </li>
                <li>Preview freely · publish with confirm</li>
              </ol>
              <button class="kc-btn kc-btn-signal w-full sm:w-auto" type="submit">
                Create site
              </button>
            </form>
          )}

          <p class="kc-meta-bar relative z-10">
            <span>pin keel at create</span>
            <span>export anytime</span>
          </p>
        </div>
      </main>
    </Layout>
  );
}

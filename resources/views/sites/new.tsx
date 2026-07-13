import Layout from "../layout.js";

export default function SiteNew({ presets, error }: { presets: string[]; error: string | null }) {
  return (
    <Layout title="New site">
      <main class="kc-page kc-page-narrow">
        <p class="kc-kicker kc-rise">Scaffold</p>
        <h1 class="kc-display kc-rise kc-rise-delay-1 mt-2 text-[clamp(2.4rem,5vw,3.5rem)]">New site</h1>
        <span class="kc-rule kc-rise kc-rise-delay-1" aria-hidden="true" />
        <p class="kc-rise kc-rise-delay-2 mt-4 text-[var(--color-muted)]">
          Pick a Keel preset. Customize via <span class="kc-mono text-sm">keel-mcp</span>, then preview and
          publish.
        </p>

        {error && <p class="kc-flash kc-flash-error kc-rise mt-6">{error}</p>}

        <form method="post" action="/sites" class="kc-panel kc-rise kc-rise-delay-3 mt-8 space-y-5 p-6">
          <label class="kc-label">
            Name
            <input class="kc-input" name="name" placeholder="My app" required />
          </label>
          <fieldset>
            <legend class="mb-3 text-xs font-medium text-[var(--color-ink-soft)]">Preset</legend>
            <div class="grid gap-2 sm:grid-cols-2">
              {presets.map((p, i) => (
                <label class="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--color-line)] bg-white px-3 py-3 has-[:checked]:border-[var(--color-harbor)] has-[:checked]:bg-[color-mix(in_oklab,var(--color-harbor)_8%,white)]">
                  <input
                    type="radio"
                    name="preset"
                    value={p}
                    class="mt-1 accent-[var(--color-harbor)]"
                    checked={i === 0 ? true : undefined}
                  />
                  <span>
                    <span class="block font-semibold">{p}</span>
                    <span class="mt-0.5 block text-xs text-[var(--color-muted)]">
                      {p === "minimal"
                        ? "Static-friendly Worker"
                        : p === "api"
                          ? "JSON API + D1"
                          : p === "app"
                            ? "Full app surface"
                            : "Accounts, teams, billing"}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <button class="kc-btn kc-btn-signal w-full sm:w-auto" type="submit">
            Create site
          </button>
        </form>
      </main>
    </Layout>
  );
}

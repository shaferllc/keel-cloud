import Layout from "../layout.js";

export default function AdminIndex({
  codes,
  allowlist,
  sites,
}: {
  codes: Array<{ id: number; code: string; uses: number; max_uses: number; expires_at: string | null }>;
  allowlist: Array<{ id: number; email: string }>;
  sites: Array<{ id: number; name: string; slug: string; status: string; team_id: number }>;
}) {
  return (
    <Layout title="Admin">
      <main class="kc-page space-y-10">
        <span class="kc-watermark" aria-hidden="true">
          Ops
        </span>

        <div class="relative z-10 kc-rise">
          <p class="kc-kicker">Platform</p>
          <h1 class="kc-display mt-2 text-[clamp(2.4rem,5vw,3.75rem)]">Admin</h1>
          <span class="kc-rule" aria-hidden="true" />
        </div>

        <section class="kc-panel kc-rise kc-rise-delay-1 relative z-10 p-6">
          <div class="kc-section-label">
            <h2 class="kc-display text-xl">Invite codes</h2>
          </div>
          <form method="post" action="/admin/invites" class="mt-2 flex flex-wrap gap-2">
            <input class="kc-input max-w-xs" name="code" placeholder="Code (optional)" />
            <input class="kc-input w-24" name="max_uses" type="number" min="1" value="1" />
            <button class="kc-btn kc-btn-primary" type="submit">
              Create
            </button>
          </form>
          <ul class="mt-4 space-y-1 text-sm text-[var(--color-muted)]">
            {codes.map((c) => (
              <li>
                <code class="kc-mono text-xs text-[var(--color-ink)]">{c.code}</code> — {c.uses}/
                {c.max_uses} used
              </li>
            ))}
          </ul>
        </section>

        <section class="kc-panel kc-rise kc-rise-delay-2 relative z-10 p-6">
          <div class="kc-section-label">
            <h2 class="kc-display text-xl">Email allowlist</h2>
          </div>
          <form method="post" action="/admin/allowlist" class="mt-2 flex flex-wrap gap-2">
            <input class="kc-input max-w-xs" type="email" name="email" required />
            <button class="kc-btn kc-btn-ghost" type="submit">
              Add
            </button>
          </form>
          <ul class="mt-4 space-y-1 text-sm text-[var(--color-muted)]">
            {allowlist.map((a) => (
              <li>{a.email}</li>
            ))}
          </ul>
        </section>

        <section class="kc-panel kc-panel-signal kc-rise kc-rise-delay-3 relative z-10 p-6">
          <div class="kc-section-label">
            <h2 class="kc-display text-xl">All sites</h2>
          </div>
          <ul class="mt-2 divide-y divide-[var(--color-line)]">
            {sites.map((s) => (
              <li class="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span>
                  <span class="font-semibold">{s.name}</span>{" "}
                  <span class="kc-mono text-xs text-[var(--color-muted)]">({s.slug})</span> ·{" "}
                  {s.status === "live" ? (
                    <span class="kc-badge kc-badge-live">{s.status}</span>
                  ) : (
                    <span class="kc-badge">{s.status}</span>
                  )}{" "}
                  · team {s.team_id}
                </span>
                {s.status !== "suspended" && (
                  <form method="post" action={`/admin/sites/${s.id}/suspend`}>
                    <button class="kc-btn-danger" type="submit">
                      Suspend
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}

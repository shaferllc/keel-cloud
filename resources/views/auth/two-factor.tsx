import Layout from "../layout.js";

export default function TwoFactor({ error }: { error: string | null }) {
  return (
    <Layout title="Two-factor" nav={false} tone="auth">
      <div class="kc-auth-shell">
        <aside class="kc-auth-brand kc-mesh-ink">
          <div class="relative z-10">
            <p class="kc-kicker kc-hero-kicker">second factor</p>
            <p class="kc-display mt-4 text-[clamp(2.5rem,4vw,3.5rem)] text-[#eaf6fa]">
              One more
              <br />
              <em class="text-[var(--color-cyan)]">check</em>.
            </p>
            <span class="kc-rule mt-6 !bg-[var(--color-cyan)]" aria-hidden="true" />
          </div>
        </aside>
        <main class="kc-auth-form relative z-10">
          <h1 class="kc-display text-4xl">Two-factor</h1>
          <p class="mt-2 text-[var(--color-ink-soft)]">
            Password accepted. You are not signed in until this code checks out.
          </p>

          {error && <p class="kc-flash kc-flash-error mt-6">{error}</p>}

          <form method="post" action="/two-factor" class="mt-8 flex flex-col gap-4">
            <label class="kc-label">
              Authenticator or recovery code
              <input class="kc-input kc-mono" name="code" required autofocus />
            </label>
            <button class="kc-btn kc-btn-primary" type="submit">
              Verify
            </button>
          </form>
        </main>
      </div>
    </Layout>
  );
}

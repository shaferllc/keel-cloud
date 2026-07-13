import Layout from "../layout.js";

export default function Register({ error }: { error: string | null }) {
  return (
    <Layout title="Register" nav={false} tone="auth">
      <div class="kc-auth-shell">
        <aside class="kc-auth-brand kc-mesh-ink">
          <div class="relative z-10">
            <p class="kc-kicker kc-hero-kicker">private alpha</p>
            <p class="kc-display mt-4 text-[clamp(2.8rem,4.5vw,4rem)] text-[#eaf6fa]">
              Join the
              <br />
              <em class="text-[var(--color-cyan)]">harbor</em>.
            </p>
            <span class="kc-rule mt-6 !bg-[var(--color-cyan)]" aria-hidden="true" />
            <p class="mt-6 max-w-sm text-base leading-relaxed text-[#bcdae4]">
              Invite code or allowlisted email. Build any Keel preset under the platform.
            </p>
          </div>
        </aside>

        <main class="kc-auth-form relative z-10">
          <a href="/" class="kc-brand text-[1.75rem] text-[var(--color-ink)] md:hidden">
            Keel<span class="kc-brand-ver">Cloud</span>
          </a>
          <h1 class="kc-display kc-rise mt-2 text-4xl md:mt-0">Join the alpha</h1>
          <p class="kc-rise kc-rise-delay-1 mt-2 text-[var(--color-ink-soft)]">
            Invite code or allowlisted email required.
          </p>

          {error && <p class="kc-flash kc-flash-error kc-rise kc-rise-delay-2 mt-6">{error}</p>}

          <form method="post" action="/register" class="kc-rise kc-rise-delay-2 mt-8 flex flex-col gap-4">
            <label class="kc-label">
              Name
              <input class="kc-input" name="name" autocomplete="name" required />
            </label>
            <label class="kc-label">
              Email
              <input class="kc-input" type="email" name="email" autocomplete="email" required />
            </label>
            <label class="kc-label">
              Password
              <input
                class="kc-input"
                type="password"
                name="password"
                autocomplete="new-password"
                required
              />
            </label>
            <label class="kc-label">
              Invite code
              <input class="kc-input kc-mono" name="invite_code" placeholder="Optional if allowlisted" />
            </label>
            <button class="kc-btn kc-btn-primary mt-2" type="submit">
              Create account
            </button>
            <p class="text-xs text-[var(--color-muted)]">
              By joining you agree to the{" "}
              <a class="underline underline-offset-2" href="/terms">
                terms
              </a>
              .
            </p>
          </form>

          <p class="kc-rise kc-rise-delay-3 mt-8 text-sm text-[var(--color-muted)]">
            Already have an account?{" "}
            <a
              class="font-semibold text-[var(--color-signal-deep)] underline decoration-[var(--color-line)] underline-offset-4"
              href="/login"
            >
              Log in
            </a>
          </p>
        </main>
      </div>
    </Layout>
  );
}

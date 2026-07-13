import Layout from "../layout.js";

export default function Register({ error }: { error: string | null }) {
  return (
    <Layout title="Register" nav={false} tone="auth">
      <div class="kc-auth-shell">
        <aside class="kc-auth-brand kc-mesh-ink">
          <div class="kc-orb kc-orb-a" aria-hidden="true" />
          <div class="kc-orb kc-orb-b" aria-hidden="true" />
          <span class="kc-watermark kc-watermark-ink" aria-hidden="true">
            Alpha
          </span>
          <div class="relative z-10">
            <p class="kc-kicker kc-hero-kicker">private alpha</p>
            <p class="kc-brand mt-4 text-[clamp(3rem,5vw,4.5rem)]">
              Join the
              <br />
              harbor.
            </p>
            <span class="kc-rule kc-rule-wide" aria-hidden="true" />
            <p class="kc-hero-copy mt-6 max-w-sm text-base leading-relaxed">
              Invite code or allowlisted email. Build any Keel preset under the platform.
            </p>
          </div>
        </aside>

        <main class="kc-auth-form">
          <a href="/" class="kc-brand text-3xl text-[var(--color-ink)] md:hidden">
            Keel<span class="kc-slash" aria-hidden="true" />
            <span class="text-[var(--color-harbor)]">Cloud</span>
          </a>
          <h1 class="kc-display kc-rise mt-2 text-4xl md:mt-0">Join the alpha</h1>
          <p class="kc-rise kc-rise-delay-1 mt-2 text-[var(--color-muted)]">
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
              <input class="kc-input" name="invite_code" placeholder="Optional if allowlisted" />
            </label>
            <button class="kc-btn kc-btn-signal mt-2" type="submit">
              Create account
            </button>
          </form>

          <p class="kc-rise kc-rise-delay-3 mt-8 text-sm text-[var(--color-muted)]">
            Already have an account?{" "}
            <a
              class="font-semibold text-[var(--color-harbor-deep)] underline underline-offset-4"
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

import Layout from "../layout.js";

export default function Login({ error }: { error: string | null }) {
  return (
    <Layout title="Log in" nav={false} tone="auth">
      <div class="kc-auth-shell">
        <aside class="kc-auth-brand kc-mesh-ink">
          <div class="kc-orb kc-orb-a" aria-hidden="true" />
          <div class="kc-orb kc-orb-b" aria-hidden="true" />
          <span class="kc-watermark kc-watermark-ink" aria-hidden="true">
            Dock
          </span>
          <div class="relative z-10">
            <p class="kc-kicker kc-hero-kicker">keeljs.cloud</p>
            <p class="kc-brand mt-4 text-[clamp(3rem,5vw,4.5rem)]">
              Ship from
              <br />
              the dock.
            </p>
            <span class="kc-rule kc-rule-wide" aria-hidden="true" />
            <p class="kc-hero-copy mt-6 max-w-sm text-base leading-relaxed">
              Preview freely. Publish with intent. Export anytime.
            </p>
          </div>
        </aside>

        <main class="kc-auth-form">
          <a href="/" class="kc-brand text-3xl text-[var(--color-ink)] md:hidden">
            Keel<span class="kc-slash" aria-hidden="true" />
            <span class="text-[var(--color-harbor)]">Cloud</span>
          </a>
          <h1 class="kc-display kc-rise mt-2 text-4xl md:mt-0">Log in</h1>
          <p class="kc-rise kc-rise-delay-1 mt-2 text-[var(--color-muted)]">
            Continue to your sites, tokens, and ship loop.
          </p>

          {error && <p class="kc-flash kc-flash-error kc-rise kc-rise-delay-2 mt-6">{error}</p>}

          <form method="post" action="/login" class="kc-rise kc-rise-delay-2 mt-8 flex flex-col gap-4">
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
                autocomplete="current-password"
                required
              />
            </label>
            <button class="kc-btn kc-btn-primary mt-2" type="submit">
              Log in
            </button>
          </form>

          <p class="kc-rise kc-rise-delay-3 mt-8 text-sm text-[var(--color-muted)]">
            <a
              class="font-semibold text-[var(--color-harbor-deep)] underline decoration-[var(--color-fog)] underline-offset-4"
              href="/register"
            >
              Register
            </a>
            {" · "}
            <a class="underline decoration-[var(--color-fog)] underline-offset-4" href="/forgot-password">
              Forgot password?
            </a>
          </p>
        </main>
      </div>
    </Layout>
  );
}

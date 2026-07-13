import Layout from "../layout.js";

export default function Login({ error }: { error: string | null }) {
  return (
    <Layout title="Log in" nav={false} tone="auth">
      <div class="kc-auth-shell">
        <aside class="kc-auth-brand kc-mesh-ink">
          <div class="relative z-10">
            <p class="kc-kicker kc-hero-kicker">keeljs.cloud</p>
            <p class="kc-display mt-4 text-[clamp(2.8rem,4.5vw,4rem)] text-[#eaf6fa]">
              Ship from
              <br />
              the <em class="text-[var(--color-cyan)]">dock</em>.
            </p>
            <span class="kc-rule kc-rule-harbor mt-6 !bg-[var(--color-cyan)]" aria-hidden="true" />
            <p class="mt-6 max-w-sm text-base leading-relaxed text-[#bcdae4]">
              Preview freely. Publish with intent. Export anytime.
            </p>
          </div>
        </aside>

        <main class="kc-auth-form relative z-10">
          <a href="/" class="kc-brand text-[1.75rem] text-[var(--color-ink)] md:hidden">
            Keel<span class="kc-brand-ver">Cloud</span>
          </a>
          <h1 class="kc-display kc-rise mt-2 text-4xl md:mt-0">Log in</h1>
          <p class="kc-rise kc-rise-delay-1 mt-2 text-[var(--color-ink-soft)]">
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
              class="font-semibold text-[var(--color-signal-deep)] underline decoration-[var(--color-line)] underline-offset-4"
              href="/register"
            >
              Register
            </a>
            {" · "}
            <a class="underline decoration-[var(--color-line)] underline-offset-4" href="/forgot-password">
              Forgot password?
            </a>
          </p>
        </main>
      </div>
    </Layout>
  );
}

import Layout from "../layout.js";

export default function Forgot({ sent }: { sent: boolean }) {
  return (
    <Layout title="Reset your password" nav={false} tone="auth">
      <div class="kc-auth-shell">
        <aside class="kc-auth-brand kc-mesh-ink">
          <div class="relative z-10">
            <p class="kc-kicker kc-hero-kicker">recovery</p>
            <p class="kc-display mt-4 text-[clamp(2.5rem,4vw,3.5rem)] text-[#eaf6fa]">
              Reset
              <br />
              <em class="text-[var(--color-cyan)]">course</em>.
            </p>
            <span class="kc-rule mt-6 !bg-[var(--color-cyan)]" aria-hidden="true" />
          </div>
        </aside>
        <main class="kc-auth-form relative z-10">
          <a href="/" class="kc-brand text-[1.75rem] text-[var(--color-ink)] md:hidden">
            Keel<span class="kc-brand-ver">Cloud</span>
          </a>
          <h1 class="kc-display mt-2 text-4xl md:mt-0">Reset password</h1>

          {sent ? (
            <p class="kc-flash kc-flash-ok mt-8">
              If that address has an account, a link is on its way.
            </p>
          ) : (
            <form method="post" action="/forgot-password" class="mt-8 flex flex-col gap-4">
              <label class="kc-label">
                Email
                <input class="kc-input" type="email" name="email" required />
              </label>
              <button class="kc-btn kc-btn-primary" type="submit">
                Send the link
              </button>
            </form>
          )}

          <p class="mt-8 text-sm text-[var(--color-muted)]">
            <a class="underline underline-offset-4" href="/login">
              Back to log in
            </a>
          </p>
        </main>
      </div>
    </Layout>
  );
}

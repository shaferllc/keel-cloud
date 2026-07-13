import Layout from "../layout.js";

export default function Login({ error }: { error: string | null }) {
  return (
    <Layout title="Log in" nav={false} tone="auth">
      <main class="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
        <a href="/" class="kc-brand kc-rise text-3xl text-[var(--color-ink)]">
          Keel<span class="text-[var(--color-harbor)]"> Cloud</span>
        </a>
        <h1 class="kc-display kc-rise kc-rise-delay-1 mt-10 text-4xl">Log in</h1>
        <p class="kc-rise kc-rise-delay-2 mt-2 text-[var(--color-muted)]">
          Continue to your sites, tokens, and ship loop.
        </p>

        {error && <p class="kc-flash kc-flash-error kc-rise kc-rise-delay-2 mt-6">{error}</p>}

        <form method="post" action="/login" class="kc-rise kc-rise-delay-3 mt-8 flex flex-col gap-4">
          <label class="kc-label">
            Email
            <input class="kc-input" type="email" name="email" autocomplete="email" required />
          </label>
          <label class="kc-label">
            Password
            <input class="kc-input" type="password" name="password" autocomplete="current-password" required />
          </label>
          <button class="kc-btn kc-btn-primary mt-2" type="submit">
            Log in
          </button>
        </form>

        <p class="kc-rise kc-rise-delay-4 mt-8 text-sm text-[var(--color-muted)]">
          <a class="font-medium text-[var(--color-harbor-deep)] underline decoration-[var(--color-fog)] underline-offset-4" href="/register">
            Register
          </a>
          {" · "}
          <a class="underline decoration-[var(--color-fog)] underline-offset-4" href="/forgot-password">
            Forgot password?
          </a>
        </p>
      </main>
    </Layout>
  );
}

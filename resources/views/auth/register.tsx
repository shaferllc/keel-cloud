import Layout from "../layout.js";

export default function Register({ error }: { error: string | null }) {
  return (
    <Layout title="Register" nav={false} tone="auth">
      <main class="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
        <a href="/" class="kc-brand kc-rise text-3xl text-[var(--color-ink)]">
          Keel<span class="text-[var(--color-harbor)]"> Cloud</span>
        </a>
        <h1 class="kc-display kc-rise kc-rise-delay-1 mt-10 text-4xl">Join the alpha</h1>
        <p class="kc-rise kc-rise-delay-2 mt-2 text-[var(--color-muted)]">
          Invite code or allowlisted email required.
        </p>

        {error && <p class="kc-flash kc-flash-error kc-rise kc-rise-delay-2 mt-6">{error}</p>}

        <form method="post" action="/register" class="kc-rise kc-rise-delay-3 mt-8 flex flex-col gap-4">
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
            <input class="kc-input" type="password" name="password" autocomplete="new-password" required />
          </label>
          <label class="kc-label">
            Invite code
            <input class="kc-input" name="invite_code" placeholder="Optional if allowlisted" />
          </label>
          <button class="kc-btn kc-btn-signal mt-2" type="submit">
            Create account
          </button>
        </form>

        <p class="kc-rise kc-rise-delay-4 mt-8 text-sm text-[var(--color-muted)]">
          Already have an account?{" "}
          <a class="font-medium text-[var(--color-harbor-deep)] underline underline-offset-4" href="/login">
            Log in
          </a>
        </p>
      </main>
    </Layout>
  );
}

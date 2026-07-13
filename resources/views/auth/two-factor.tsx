import Layout from "../layout.js";

export default function TwoFactor({ error }: { error: string | null }) {
  return (
    <Layout title="Two-factor" nav={false} tone="auth">
      <main class="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
        <a href="/" class="kc-brand text-3xl text-[var(--color-ink)]">
          Keel<span class="text-[var(--color-harbor)]"> Cloud</span>
        </a>
        <h1 class="kc-display mt-10 text-4xl">Two-factor</h1>
        <p class="mt-2 text-[var(--color-muted)]">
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
    </Layout>
  );
}

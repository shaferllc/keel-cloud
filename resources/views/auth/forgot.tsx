import Layout from "../layout.js";

export default function Forgot({ sent }: { sent: boolean }) {
  return (
    <Layout title="Reset your password" nav={false} tone="auth">
      <main class="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
        <a href="/" class="kc-brand text-3xl text-[var(--color-ink)]">
          Keel<span class="text-[var(--color-harbor)]"> Cloud</span>
        </a>
        <h1 class="kc-display mt-10 text-4xl">Reset password</h1>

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
    </Layout>
  );
}

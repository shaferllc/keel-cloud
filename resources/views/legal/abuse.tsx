import Layout from "../layout.js";

export default function Abuse({ sent, error }: { sent: boolean; error: string | null }) {
  return (
    <Layout title="Report abuse" tone="marketing" nav={false}>
      <main class="kc-page kc-page-narrow kc-corners">
        <div class="relative z-10">
          <p class="kc-kicker">Trust</p>
          <h1 class="kc-display mt-3 text-[clamp(2.4rem,5vw,3.5rem)]">Report abuse</h1>
          <span class="kc-rule" aria-hidden="true" />
          <p class="mt-4 text-[var(--color-muted)]">
            Tell us about a Keel Cloud site that breaks the law or our terms. Manual review during
            alpha.
          </p>

          {sent ? (
            <p class="kc-flash kc-flash-ok mt-8">Report received. We’ll review it.</p>
          ) : (
            <>
              {error ? <p class="kc-flash kc-flash-error mt-6">{error}</p> : null}
              <form method="post" action="/abuse" class="kc-panel mt-8 space-y-5 p-6">
                <label class="kc-label">
                  Your email
                  <input class="kc-input" type="email" name="email" placeholder="you@example.com" />
                </label>
                <label class="kc-label">
                  Site URL
                  <input
                    class="kc-input kc-mono"
                    name="url"
                    placeholder="https://slug.keeljs.cloud"
                  />
                </label>
                <label class="kc-label">
                  Details
                  <textarea
                    class="kc-input min-h-[8rem]"
                    name="details"
                    required
                    placeholder="What happened, and why it should be taken down."
                  />
                </label>
                <button class="kc-btn kc-btn-signal" type="submit">
                  Submit report
                </button>
              </form>
            </>
          )}

          <p class="kc-meta-bar">
            <a href="/terms">Terms</a>
            <a href="/">Home</a>
          </p>
        </div>
      </main>
    </Layout>
  );
}

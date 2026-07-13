import Layout from "../layout.js";

export default function Terms() {
  return (
    <Layout title="Terms" tone="marketing" nav={false}>
      <main class="kc-page kc-page-narrow kc-corners">
        <div class="relative z-10">
          <p class="kc-kicker">Legal</p>
          <h1 class="kc-display mt-3 text-[clamp(2.4rem,5vw,3.5rem)]">Terms of service</h1>
          <span class="kc-rule" aria-hidden="true" />
          <div class="mt-8 space-y-5 text-[1.02rem] leading-relaxed text-[var(--color-muted)]">
            <p>
              Keel Cloud is a private-alpha hosting control plane. You may create sites from Keel
              presets, preview and publish on our Cloudflare account, and export your project
              anytime.
            </p>
            <p>
              Do not host malware, phishing, spam, illegal content, or anything that abuses shared
              infrastructure. We may suspend or delete sites that violate these terms, with or
              without notice during alpha.
            </p>
            <p>
              Secrets you store in the vault are encrypted at rest and injected at deploy — never
              commit them to git. You are responsible for keys and data in your apps.
            </p>
            <p>
              Soft-deleted sites are retained about 30 days, then removed. Export before you delete
              if you need a copy.
            </p>
            <p>
              Report abuse at{" "}
              <a class="font-semibold text-[var(--color-harbor-deep)] underline" href="/abuse">
                /abuse
              </a>
              .
            </p>
          </div>
          <p class="kc-meta-bar">
            <a href="/">Home</a>
            <a href="/abuse">Report abuse</a>
          </p>
        </div>
      </main>
    </Layout>
  );
}

import Layout from "../layout.js";

export default function BillingIndex({
  teamName,
  plan,
  siteCount,
  siteLimit,
  customDomains,
  priceConfigured,
  isOwner,
  subscribed,
  onGracePeriod,
  flash,
  error,
}: {
  teamName: string;
  plan: "free" | "pro";
  siteCount: number;
  siteLimit: number | null;
  customDomains: boolean;
  priceConfigured: boolean;
  isOwner: boolean;
  subscribed: boolean;
  onGracePeriod: boolean;
  flash: string | null;
  error: string | null;
}) {
  return (
    <Layout title="Billing">
      <main class="kc-page kc-page-mid kc-corners">
        <div class="kc-page-feet" aria-hidden="true">
          <span />
          <span />
        </div>

        <span class="kc-watermark" aria-hidden="true">
          Plan
        </span>

        <p class="kc-kicker kc-rise relative z-10">Plan</p>
        <h1 class="kc-display kc-rise kc-rise-delay-1 relative z-10 mt-3 text-[clamp(2.4rem,5vw,3.75rem)]">
          Billing
        </h1>
        <span class="kc-rule relative z-10" aria-hidden="true" />
        <p class="kc-rise kc-rise-delay-2 relative z-10 mt-4 text-[var(--color-muted)]">
          Team <span class="font-semibold text-[var(--color-ink)]">{teamName}</span>
          {" · "}
          <span class={plan === "pro" ? "kc-badge kc-badge-pro" : "kc-badge"}>
            {plan === "pro" ? "Pro" : "Free"}
            {onGracePeriod ? " · canceling" : ""}
          </span>
        </p>

        {error ? <p class="kc-flash kc-flash-error relative z-10 mt-6">{error}</p> : null}
        {flash ? <p class="kc-flash kc-flash-ok relative z-10 mt-6">{flash}</p> : null}

        <section class="relative z-10 mt-10 grid gap-4 sm:grid-cols-2">
          <div
            class={`kc-panel kc-rise kc-rise-delay-2 p-6 ${plan === "free" ? "ring-2 ring-[var(--color-ink)] ring-offset-2 ring-offset-[var(--color-mist)]" : ""}`}
          >
            <h2 class="kc-display text-2xl">Free</h2>
            <ul class="mt-5 space-y-2.5 text-sm text-[var(--color-muted)]">
              <li>1 site</li>
              <li>Preview + publish on *.keeljs.cloud</li>
              <li>MCP + API tokens</li>
              <li>Platform hostnames only</li>
            </ul>
            {plan === "free" ? (
              <p class="mt-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                Current plan
              </p>
            ) : null}
          </div>

          <div
            class={`kc-panel kc-rise kc-rise-delay-3 p-6 ${plan === "pro" ? "ring-2 ring-[var(--color-harbor)] ring-offset-2 ring-offset-[var(--color-mist)]" : ""}`}
          >
            <h2 class="kc-display text-2xl text-[var(--color-harbor-deep)]">Pro</h2>
            <ul class="mt-5 space-y-2.5 text-sm text-[var(--color-muted)]">
              <li>More sites {siteLimit == null && plan === "pro" ? "(unlimited)" : ""}</li>
              <li>Custom domains on production</li>
              <li>Same MCP / preview / publish loop</li>
            </ul>
            {plan === "pro" ? (
              <p class="mt-6 text-xs font-semibold uppercase tracking-wider text-[var(--color-harbor-deep)]">
                Current plan
              </p>
            ) : null}
          </div>
        </section>

        <div class="kc-rise kc-rise-delay-4 relative z-10 mt-8 grid gap-6 border-y border-[var(--color-line)] py-7 sm:grid-cols-3">
          <div class="kc-stat">
            <p class="kc-stat-label">Sites</p>
            <p class="kc-stat-value">
              {siteCount}
              {siteLimit != null ? (
                <span class="text-base font-medium text-[var(--color-muted)]"> / {siteLimit}</span>
              ) : (
                <span class="text-base font-medium text-[var(--color-muted)]"> · ∞</span>
              )}
            </p>
          </div>
          <div class="kc-stat">
            <p class="kc-stat-label">Custom domains</p>
            <p class="kc-stat-value">{customDomains ? "Yes" : "Pro"}</p>
          </div>
          <div class="kc-stat">
            <p class="kc-stat-label">Stripe</p>
            <p class="kc-stat-value">{priceConfigured ? "Ready" : "Unset"}</p>
          </div>
        </div>

        <div class="relative z-10 mt-8 flex flex-wrap gap-3">
          {isOwner && plan === "free" && priceConfigured ? (
            <form method="post" action="/billing/checkout">
              <button class="kc-btn kc-btn-signal" type="submit">
                Upgrade to Pro
              </button>
            </form>
          ) : null}
          {isOwner && subscribed ? (
            <form method="post" action="/billing/portal">
              <button class="kc-btn kc-btn-ghost" type="submit">
                Manage subscription
              </button>
            </form>
          ) : null}
          {!isOwner ? (
            <p class="text-sm text-[var(--color-muted)]">Ask the team owner to manage billing.</p>
          ) : null}
          {isOwner && !priceConfigured ? (
            <p class="text-sm text-[var(--color-muted)]">
              Set <code class="kc-mono bg-white px-1.5 py-0.5 text-xs">STRIPE_PRICE_PRO</code> to
              enable checkout.
            </p>
          ) : null}
        </div>

        <p class="kc-meta-bar relative z-10">
          <span>team as customer</span>
          <span>owner manages stripe</span>
        </p>
      </main>
    </Layout>
  );
}

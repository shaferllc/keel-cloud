import Layout from "./layout.js";

function HullFig() {
  return (
    <svg viewBox="0 0 360 384" width="100%" role="img" aria-label="Cloud control-plane schematic">
      <text x="24" y="26" class="lbl">
        FIG. 01
      </text>
      <text x="336" y="26" class="lbl" text-anchor="end">
        SCALE 1:1
      </text>

      <line class="thin" x1="56" y1="70" x2="150" y2="70" />
      <line class="thin" x1="210" y1="70" x2="304" y2="70" />
      <line class="thin" x1="56" y1="64" x2="56" y2="88" />
      <line class="thin" x1="304" y1="64" x2="304" y2="88" />
      <text x="180" y="74" class="lbl" text-anchor="middle">
        FLEET
      </text>

      <line class="stroke" x1="56" y1="96" x2="304" y2="96" />
      <path class="stroke" d="M56,96 C58,210 108,302 180,316" />
      <path class="stroke" d="M304,96 C302,210 252,302 180,316" />
      <path class="thin" d="M70,98 C74,206 118,290 180,302" />
      <path class="thin" d="M290,98 C286,206 242,290 180,302" />

      <path class="thin" d="M106,118 C118,205 150,268 180,280" />
      <path class="thin" d="M254,118 C242,205 210,268 180,280" />

      <line class="wl" x1="30" y1="150" x2="330" y2="150" />
      <text x="34" y="145" class="lbl">
        WL
      </text>

      <rect
        x="118"
        y="168"
        width="124"
        height="72"
        fill="none"
        stroke="var(--color-harbor)"
        stroke-dasharray="4 3"
        stroke-width="1.25"
      />
      <text x="180" y="200" class="lbl" text-anchor="middle" fill="var(--color-harbor-deep)">
        CONTROL
      </text>
      <text x="180" y="214" class="lbl" text-anchor="middle" fill="var(--color-harbor-deep)">
        PLANE
      </text>

      <line class="acc" x1="180" y1="302" x2="180" y2="308" />
      <path class="accf" d="M173,308 L173,346 Q180,358 187,346 L187,308 Z" />

      <line class="thin" x1="316" y1="150" x2="328" y2="150" />
      <line class="thin" x1="316" y1="352" x2="328" y2="352" />
      <line class="thin" x1="322" y1="150" x2="322" y2="352" />
      <text x="322" y="250" class="lbl" text-anchor="middle" transform="rotate(90 322 250)">
        DRAFT
      </text>

      <line class="acc" x1="188" y1="332" x2="228" y2="332" />
      <text x="232" y="335" class="lblk">
        CLOUD · α
      </text>

      <path class="thin" d="M18,26 v-8 h8 M334,18 h8 v8 M18,358 v8 h8 M334,366 h8 v-8" />
    </svg>
  );
}

export default function Welcome({ signedIn }: { signedIn: boolean }) {
  return (
    <Layout title="Hosted Keel" nav={false} tone="marketing">
      <header class="kc-hero-bar relative z-10">
        <div class="row">
          <a href="/" class="kc-brand flex items-baseline text-[1.5rem] text-[var(--color-ink)]">
            Keel
            <span class="kc-brand-ver">Cloud · α</span>
          </a>
          <nav>
            <a href="https://keeljs.com">Framework</a>
            <a href="https://keeljs.com/docs">Docs</a>
            {signedIn ? (
              <a href="/dashboard">Dashboard</a>
            ) : (
              <>
                <a href="/login">Log in</a>
                <a
                  class="border border-[var(--color-ink)] px-3 py-1.5 text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-mist)]"
                  href="/register"
                >
                  Join ↗
                </a>
              </>
            )}
          </nav>
        </div>
      </header>

      <main class="relative z-10">
        <section class="kc-hero">
          <div class="kc-rise">
            <span class="kc-kicker">Hosted control plane for Keel</span>
            <h1>
              Every site
              <br />
              needs a <em>harbor</em>.
            </h1>
            <p class="kc-hero-lead">
              Scaffold any Keel preset, shape it with MCP, preview freely, publish when you mean it —
              under the platform, exportable anytime.
            </p>
            <div class="flex flex-wrap gap-3">
              {signedIn ? (
                <a class="kc-btn kc-btn-primary" href="/dashboard">
                  Open dashboard
                </a>
              ) : (
                <>
                  <a class="kc-btn kc-btn-primary" href="/register">
                    Join with invite
                  </a>
                  <a class="kc-btn kc-btn-ghost" href="/login">
                    Log in
                  </a>
                </>
              )}
            </div>
            <div class="kc-install">
              <code>
                <span class="sig">$</span> keel-mcp · KEEL_CLOUD_TOKEN
              </code>
            </div>
          </div>

          <figure class="kc-figure kc-rise kc-rise-delay-1">
            <HullFig />
            <figcaption>Hull cross-section · control plane · sites on the beam</figcaption>
          </figure>
        </section>

        <section class="border-t border-[var(--color-line)]">
          <div class="mx-auto grid max-w-[74rem] gap-10 px-8 py-16 md:grid-cols-[1fr_1.2fr]">
            <div>
              <span class="kc-kicker">Ship loop</span>
              <h2 class="kc-display mt-3 text-[clamp(2rem,4vw,3rem)]">
                Preview freely.
                <br />
                Publish with intent.
              </h2>
            </div>
            <ol class="border-t border-[var(--color-ink)]">
              {[
                ["01", "CREATE", "Pick a preset — minimal, api, app, or saas."],
                ["02", "SHAPE", "Edit via keel-mcp with your own IDE keys."],
                ["03", "PREVIEW", "Deploy to an isolated Worker + D1."],
                ["04", "PUBLISH", "Confirm, then ship production."],
                ["05", "EXPORT", "Take the real project — git + SQL — anytime."],
              ].map(([n, t, d]) => (
                <li class="grid grid-cols-[3.5rem_1fr] gap-4 border-b border-[var(--color-line)] py-4 md:grid-cols-[3.5rem_8rem_1fr]">
                  <span class="kc-mono text-sm text-[var(--color-signal)]">{n}</span>
                  <span class="kc-mono text-sm font-medium uppercase tracking-wide">{t}</span>
                  <span class="text-[var(--color-ink-soft)] md:col-start-3">{d}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section class="kc-mesh-ink relative border-t border-[var(--color-navy)]">
          <div class="relative z-10 mx-auto grid max-w-[74rem] gap-10 px-8 py-16 md:grid-cols-2 md:items-center">
            <div>
              <span class="kc-kicker kc-hero-kicker">Platform</span>
              <h2 class="kc-display mt-3 text-[clamp(2rem,4vw,3rem)] text-[#eaf6fa]">
                Same Keel. Hosted hull.
              </h2>
              <p class="mt-4 max-w-md text-[#bcdae4]">
                Personal accounts by default. Teams when you share. Free for one site; Pro for more
                berths and custom domains.
              </p>
            </div>
            <ul class="kc-mono space-y-0 text-sm text-[#bcdae4]">
              {[
                ["α", "Private invite + allowlist"],
                ["MCP", "First-class agent tools"],
                ["BYOK", "Your IDE, your keys"],
                ["D1", "Preview + prod isolation"],
              ].map(([k, v]) => (
                <li class="flex gap-4 border-b border-[color-mix(in_oklab,var(--color-cyan)_18%,transparent)] py-3">
                  <b class="w-12 text-[var(--color-cyan)]">{k}</b>
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </Layout>
  );
}

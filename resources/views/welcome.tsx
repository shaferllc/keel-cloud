import Layout from "./layout.js";

function KeelMark() {
  return (
    <svg viewBox="0 0 980 700" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="kc-tide">
      <defs>
        <linearGradient id="hull" x1="80" y1="60" x2="860" y2="620" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0b8f8a" stop-opacity="0.7" />
          <stop offset="0.45" stop-color="#ff4d1a" stop-opacity="0.4" />
          <stop offset="1" stop-color="#cfd8e4" stop-opacity="0.15" />
        </linearGradient>
        <linearGradient id="wake" x1="140" y1="480" x2="940" y2="560" gradientUnits="userSpaceOnUse">
          <stop stop-color="#7fd4d0" stop-opacity="0" />
          <stop offset="0.35" stop-color="#7fd4d0" stop-opacity="0.55" />
          <stop offset="1" stop-color="#7fd4d0" stop-opacity="0" />
        </linearGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      <circle cx="700" cy="280" r="180" stroke="#9fd9d7" stroke-opacity="0.12" stroke-width="1" fill="none" />
      <circle cx="700" cy="280" r="260" stroke="#9fd9d7" stroke-opacity="0.08" stroke-width="1" fill="none" />
      <circle cx="700" cy="280" r="340" stroke="#ff4d1a" stroke-opacity="0.06" stroke-width="1" fill="none" />

      <g opacity="0.2" stroke="#d8e0ea" stroke-width="1">
        <line x1="20" y1="90" x2="940" y2="140" />
        <line x1="20" y1="150" x2="940" y2="190" />
        <line x1="20" y1="210" x2="940" y2="240" />
        <line x1="20" y1="270" x2="940" y2="290" />
        <line x1="20" y1="330" x2="940" y2="340" />
        <line x1="20" y1="390" x2="940" y2="390" />
        <line x1="20" y1="450" x2="940" y2="440" />
        <line x1="80" y1="40" x2="160" y2="660" />
        <line x1="200" y1="40" x2="260" y2="660" />
        <line x1="320" y1="40" x2="360" y2="660" />
        <line x1="440" y1="40" x2="460" y2="660" />
        <line x1="560" y1="40" x2="560" y2="660" />
        <line x1="680" y1="40" x2="660" y2="660" />
        <line x1="800" y1="40" x2="760" y2="660" />
      </g>

      <path
        d="M60 520 C 280 450, 420 560, 600 490 C 740 440, 840 520, 960 480"
        stroke="url(#wake)"
        stroke-width="56"
        stroke-linecap="round"
        filter="url(#soft)"
        class="kc-draw-path"
      />

      <path
        d="M120 240 L 540 110 L 840 280 L 740 460 L 280 540 L 140 380 Z"
        fill="url(#hull)"
        stroke="#9fd9d7"
        stroke-width="2.5"
        class="kc-drift"
      />
      <path
        d="M290 270 L 640 200 L 710 340 L 360 410 Z"
        fill="#07111c"
        fill-opacity="0.5"
        stroke="#eef2f7"
        stroke-opacity="0.4"
        stroke-width="1.5"
      />
      <path
        d="M450 140 L 485 70 L 505 270"
        stroke="#ff4d1a"
        stroke-width="4"
        stroke-linecap="round"
        class="kc-draw-path"
      />
      <circle cx="485" cy="64" r="9" fill="#ff4d1a" />
      <text
        x="700"
        y="620"
        fill="#cfd8e4"
        fill-opacity="0.35"
        font-family="IBM Plex Mono, monospace"
        font-size="14"
        letter-spacing="4"
      >
        PREVIEW → PUBLISH
      </text>
    </svg>
  );
}

export default function Welcome({ signedIn }: { signedIn: boolean }) {
  return (
    <Layout title="Hosted Keel" nav={false} tone="marketing">
      <main class="relative isolate min-h-screen overflow-hidden">
        <div class="kc-orb kc-orb-a" aria-hidden="true" />
        <div class="kc-orb kc-orb-b" aria-hidden="true" />
        <div class="kc-hero-chart" aria-hidden="true" />
        <div class="kc-horizon" aria-hidden="true" />
        <div class="kc-hero-visual" aria-hidden="true">
          <KeelMark />
        </div>

        <a href="/" class="kc-hero-mark kc-brand kc-fade text-2xl text-white">
          Keel<span class="kc-slash" aria-hidden="true" />
          <span class="text-[var(--color-harbor)]">Cloud</span>
        </a>

        <p class="kc-hero-meta kc-fade">α · private · byok</p>

        <div class="relative z-10 mx-auto flex min-h-screen max-w-[70rem] flex-col justify-end px-6 pb-16 pt-24 md:justify-center md:pb-28 md:pt-16">
          <p class="kc-kicker kc-hero-kicker kc-rise">keeljs.cloud · private alpha</p>
          <h1 class="kc-brand kc-rise kc-rise-delay-1 mt-4 max-w-[10ch] text-[clamp(4rem,13vw,9rem)] text-white">
            Keel Cloud
          </h1>
          <span class="kc-rule kc-rule-wide" aria-hidden="true" />
          <p class="kc-rise kc-rise-delay-2 kc-hero-copy mt-6 max-w-md text-lg leading-relaxed md:text-xl md:leading-relaxed">
            Scaffold any Keel preset, shape it with MCP, preview freely, publish when you mean it.
          </p>

          <div class="kc-rise kc-rise-delay-3 mt-10 flex flex-wrap gap-3">
            {signedIn ? (
              <a class="kc-btn kc-btn-signal" href="/dashboard">
                Open dashboard
              </a>
            ) : (
              <>
                <a class="kc-btn kc-btn-signal" href="/register">
                  Join with invite
                </a>
                <a class="kc-btn kc-btn-on-ink" href="/login">
                  Log in
                </a>
              </>
            )}
          </div>
        </div>
      </main>
    </Layout>
  );
}

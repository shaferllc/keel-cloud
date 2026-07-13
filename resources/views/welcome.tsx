import Layout from "./layout.js";

function KeelMark() {
  return (
    <svg viewBox="0 0 920 640" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="hull" x1="120" y1="80" x2="780" y2="560" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0d7c7a" stop-opacity="0.55" />
          <stop offset="0.55" stop-color="#e85d04" stop-opacity="0.35" />
          <stop offset="1" stop-color="#d8e0ea" stop-opacity="0.2" />
        </linearGradient>
        <linearGradient id="wake" x1="200" y1="420" x2="860" y2="520" gradientUnits="userSpaceOnUse">
          <stop stop-color="#7ec8c6" stop-opacity="0" />
          <stop offset="0.4" stop-color="#7ec8c6" stop-opacity="0.45" />
          <stop offset="1" stop-color="#7ec8c6" stop-opacity="0" />
        </linearGradient>
      </defs>
      <g opacity="0.22" stroke="#d8e0ea" stroke-width="1">
        <line x1="40" y1="80" x2="880" y2="120" />
        <line x1="40" y1="122" x2="880" y2="158" />
        <line x1="40" y1="164" x2="880" y2="196" />
        <line x1="40" y1="206" x2="880" y2="234" />
        <line x1="40" y1="248" x2="880" y2="272" />
        <line x1="40" y1="290" x2="880" y2="310" />
        <line x1="40" y1="332" x2="880" y2="348" />
        <line x1="40" y1="374" x2="880" y2="386" />
        <line x1="40" y1="416" x2="880" y2="424" />
        <line x1="40" y1="458" x2="880" y2="462" />
        <line x1="60" y1="40" x2="120" y2="600" />
        <line x1="150" y1="40" x2="200" y2="600" />
        <line x1="240" y1="40" x2="280" y2="600" />
        <line x1="330" y1="40" x2="360" y2="600" />
        <line x1="420" y1="40" x2="440" y2="600" />
        <line x1="510" y1="40" x2="520" y2="600" />
        <line x1="600" y1="40" x2="600" y2="600" />
        <line x1="690" y1="40" x2="680" y2="600" />
        <line x1="780" y1="40" x2="760" y2="600" />
      </g>
      <path
        d="M80 470 C 260 430, 420 510, 580 455 C 700 415, 800 470, 900 440"
        stroke="url(#wake)"
        stroke-width="48"
        stroke-linecap="round"
        class="kc-draw-path"
      />
      <path
        d="M140 220 L 520 120 L 780 260 L 700 420 L 300 500 L 160 360 Z"
        fill="url(#hull)"
        stroke="#9fd9d7"
        stroke-width="2"
        class="kc-drift"
      />
      <path
        d="M300 250 L 620 190 L 680 310 L 360 380 Z"
        fill="#0a1628"
        fill-opacity="0.45"
        stroke="#eef2f7"
        stroke-opacity="0.35"
        stroke-width="1.5"
      />
      <path
        d="M430 140 L 455 90 L 470 250"
        stroke="#e85d04"
        stroke-width="3"
        stroke-linecap="round"
        class="kc-draw-path"
      />
      <circle cx="455" cy="84" r="7" fill="#e85d04" />
    </svg>
  );
}

export default function Welcome({ signedIn }: { signedIn: boolean }) {
  return (
    <Layout title="Hosted Keel" nav={false} tone="marketing">
      <main class="relative isolate min-h-screen overflow-hidden">
        <div class="kc-hero-visual" aria-hidden="true">
          <KeelMark />
        </div>

        <div class="relative z-10 mx-auto flex min-h-screen max-w-[68rem] flex-col justify-end px-6 pb-16 pt-10 md:justify-center md:pb-24">
          <p class="kc-kicker kc-hero-kicker kc-rise">keeljs.cloud · private alpha</p>
          <h1 class="kc-brand kc-rise kc-rise-delay-1 mt-5 max-w-3xl text-[clamp(3.4rem,11vw,7.5rem)] text-white">
            Keel Cloud
          </h1>
          <p class="kc-rise kc-rise-delay-2 kc-hero-copy mt-5 max-w-md text-lg leading-relaxed md:text-xl">
            Scaffold any Keel preset, shape it with MCP, preview freely, publish when you mean it.
          </p>

          <div class="kc-rise kc-rise-delay-3 mt-9 flex flex-wrap gap-3">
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

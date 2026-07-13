import type { PropsWithChildren } from "hono/jsx";

export default function Layout({
  title,
  children,
  nav,
  tone = "app",
}: PropsWithChildren<{
  title: string;
  nav?: boolean;
  tone?: "app" | "marketing" | "auth";
}>) {
  const showNav = nav !== false && tone === "app";
  // Auth keeps a clean split (ink brand + paper form). App/marketing use the paper grid.
  // Do not put `kc-mesh` on auth — its fixed ::after wash covers the navy brand panel.
  const bodyClass =
    tone === "auth"
      ? "kc-grain min-h-screen bg-[var(--color-mist)] text-[var(--color-ink)] antialiased"
      : "kc-grain kc-mesh min-h-screen text-[var(--color-ink)] antialiased";

  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <meta name="theme-color" content="#f2ede1" />
        <title>{title} · Keel Cloud</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/assets/app.css" />
      </head>
      <body class={bodyClass}>
        <div class="kc-frame" aria-hidden="true">
          <span class="tl" />
          <span class="tr" />
          <span class="bl" />
          <span class="br" />
        </div>

        {showNav && (
          <header class="kc-shell-header">
            <div class="relative z-10 mx-auto flex max-w-[74rem] items-center justify-between gap-4 px-8 py-0 h-[4.2rem]">
              <a href="/dashboard" class="kc-brand flex items-baseline text-[1.5rem] text-[var(--color-ink)]">
                Keel
                <span class="kc-brand-ver">Cloud</span>
              </a>
              <nav class="flex flex-wrap items-center gap-x-6 gap-y-2">
                <a class="kc-nav-link" href="/dashboard">
                  Sites
                </a>
                <a class="kc-nav-link" href="/sites/new">
                  New
                </a>
                <a class="kc-nav-link" href="/tokens">
                  Tokens
                </a>
                <a class="kc-nav-link" href="/billing">
                  Billing
                </a>
                <a class="kc-nav-link" href="/teams">
                  Teams
                </a>
                <form method="post" action="/logout">
                  <button class="kc-nav-link" type="submit">
                    Log out
                  </button>
                </form>
              </nav>
            </div>
          </header>
        )}
        {children}
        <footer class="relative z-10 border-t border-[var(--color-line)] px-8 py-5 text-center text-xs text-[var(--color-muted)]">
          <a class="underline underline-offset-2 hover:text-[var(--color-ink)]" href="/terms">
            Terms
          </a>
          <span class="mx-2 opacity-40">·</span>
          <a class="underline underline-offset-2 hover:text-[var(--color-ink)]" href="/abuse">
            Report abuse
          </a>
        </footer>
      </body>
    </html>
  );
}

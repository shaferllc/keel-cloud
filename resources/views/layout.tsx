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
  const bodyClass =
    tone === "marketing"
      ? "kc-grain kc-mesh-ink min-h-screen text-white antialiased"
      : "kc-grain kc-mesh min-h-screen text-[var(--color-ink)] antialiased";

  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <meta name="theme-color" content={tone === "marketing" ? "#07111c" : "#e8eef5"} />
        <title>{title} · Keel Cloud</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600;12..96,75..100,700;12..96,75..100,800&family=IBM+Plex+Mono:wght@400;500&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/assets/app.css" />
      </head>
      <body class={bodyClass}>
        {showNav && (
          <header class="kc-shell-header">
            <div class="relative z-10 mx-auto flex max-w-[70rem] items-center justify-between gap-4 px-6 py-3.5">
              <a href="/dashboard" class="kc-brand text-[1.35rem] text-[var(--color-ink)]">
                Keel<span class="kc-slash" aria-hidden="true" />
                <span class="text-[var(--color-harbor)]">Cloud</span>
              </a>
              <nav class="flex flex-wrap items-center gap-x-5 gap-y-2">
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
      </body>
    </html>
  );
}

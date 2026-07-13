import Layout from "../layout.js";

export default function TokensIndex({
  tokens,
  plaintext,
  createdName,
  cloudUrl,
  localMcpPath,
}: {
  tokens: Array<{ selector: string; name: string; token_prefix: string; last_used_at: string | null }>;
  plaintext: string | null;
  createdName?: string;
  cloudUrl: string;
  localMcpPath: string;
}) {
  const tokenPlaceholder = plaintext ?? "<paste-token>";

  const publishedSnippet = `{
  "mcpServers": {
    "keel": {
      "command": "npx",
      "args": ["-y", "keel-mcp"],
      "env": {
        "KEEL_CLOUD_TOKEN": "${tokenPlaceholder}",
        "KEEL_CLOUD_URL": "${cloudUrl}"
      }
    }
  }
}`;

  const localSnippet = `{
  "mcpServers": {
    "keel": {
      "command": "npx",
      "args": ["tsx", "${localMcpPath}"],
      "env": {
        "KEEL_CLOUD_TOKEN": "${tokenPlaceholder}",
        "KEEL_CLOUD_URL": "${cloudUrl}"
      }
    }
  }
}`;

  return (
    <Layout title="API tokens">
      <main class="kc-page kc-page-mid kc-corners">
        <div class="kc-page-feet" aria-hidden="true">
          <span />
          <span />
        </div>

        <span class="kc-watermark" aria-hidden="true">
          MCP
        </span>

        <div class="relative z-10">
          <p class="kc-kicker kc-rise">MCP</p>
          <h1 class="kc-display kc-rise kc-rise-delay-1 mt-3 text-[clamp(2.4rem,5vw,3.75rem)]">
            API tokens
          </h1>
          <span class="kc-rule" aria-hidden="true" />
          <p class="kc-rise kc-rise-delay-2 mt-4 max-w-lg text-[var(--color-muted)]">
            Wire <span class="kc-mono text-sm">KEEL_CLOUD_TOKEN</span> into{" "}
            <span class="kc-mono text-sm">keel-mcp</span> so the agent can create, preview, and
            publish.
          </p>
        </div>

        {plaintext && (
          <div class="kc-flash kc-flash-warn kc-rise relative z-10 mt-8">
            <p class="font-semibold">Copy this token now — it won’t be shown again.</p>
            {createdName ? <p class="mt-1 opacity-80">{createdName}</p> : null}
            <code class="mt-3 block break-all kc-mono text-xs">{plaintext}</code>
          </div>
        )}

        <form
          method="post"
          action="/tokens"
          class="kc-rise kc-rise-delay-3 relative z-10 mt-8 flex flex-wrap gap-2"
        >
          <input class="kc-input max-w-sm flex-1" name="name" placeholder="Token name" />
          <button class="kc-btn kc-btn-primary" type="submit">
            Create token
          </button>
        </form>

        <ul class="kc-list kc-rise kc-rise-delay-3 relative z-10 mt-8">
          {tokens.length === 0 ? (
            <li class="px-5 py-8 text-sm text-[var(--color-muted)]">No tokens yet.</li>
          ) : (
            tokens.map((t) => (
              <li class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                <div>
                  <p class="font-semibold">{t.name}</p>
                  <p class="mt-0.5 kc-mono text-xs text-[var(--color-muted)]">
                    {t.token_prefix}…
                    {t.last_used_at ? ` · last used ${t.last_used_at}` : ""}
                  </p>
                </div>
                <form method="post" action={`/tokens/${encodeURIComponent(t.selector)}/delete`}>
                  <button class="kc-btn-danger" type="submit">
                    Revoke
                  </button>
                </form>
              </li>
            ))
          )}
        </ul>

        <section class="kc-rise kc-rise-delay-4 relative z-10 mt-12 space-y-5">
          <div class="kc-section-label">
            <h2 class="kc-display text-2xl">Open in Cursor</h2>
          </div>
          <ol class="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--color-muted)]">
            <li>Create a token above and copy it.</li>
            <li>
              Add the JSON to <span class="kc-mono text-xs">.cursor/mcp.json</span>.
            </li>
            <li>
              Reload MCP so <span class="kc-mono text-xs">keel_cloud_*</span> tools appear.
            </li>
            <li>
              Create → edit <span class="kc-mono text-xs">storage_path</span> → preview → publish
              with confirm.
            </li>
          </ol>

          <div>
            <p class="mb-2 text-sm font-semibold">Published package</p>
            <pre class="kc-code">{publishedSnippet}</pre>
          </div>
          <div>
            <p class="mb-2 text-sm font-semibold">Local monorepo</p>
            <pre class="kc-code">{localSnippet}</pre>
          </div>
        </section>

        <p class="kc-meta-bar relative z-10">
          <span>keel_cloud_*</span>
          <span>shown once</span>
        </p>
      </main>
    </Layout>
  );
}

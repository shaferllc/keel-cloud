import { dirname, join } from "node:path";
import { createRequire } from "node:module";

import type { Ctx } from "@shaferllc/keel/core";
import { auth, config, view } from "@shaferllc/keel/core";

import type { User } from "../Models/User.js";
import { TokenService } from "../Services/TokenService.js";
import TokensIndex from "../../resources/views/tokens/index.js";

const tokens = () => new TokenService();

function cloudUrl(): string {
  return String(config("app.url", "http://localhost:3000")).replace(/\/$/, "");
}

function localMcpPath(): string {
  try {
    const base =
      typeof import.meta.url === "string" && import.meta.url.length > 0
        ? import.meta.url
        : `file://${process.cwd()}/`;
    const require = createRequire(base);
    const keelPkg = require.resolve("@shaferllc/keel/package.json");
    return join(dirname(keelPkg), "bin", "keel-mcp.ts");
  } catch {
    return "keel-mcp";
  }
}

function mapTokens(list: Awaited<ReturnType<TokenService["listFor"]>>) {
  return list.map((t) => ({
    selector: t.selector,
    name: t.name ?? "Token",
    token_prefix: `keel_${t.selector.slice(0, 8)}`,
    last_used_at: t.lastUsedAt != null ? new Date(t.lastUsedAt).toISOString() : null,
  }));
}

export class TokenController {
  async index(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    const list = await tokens().listFor(user.id);
    return c.html(
      await view(TokensIndex, {
        tokens: mapTokens(list),
        plaintext: null,
        cloudUrl: cloudUrl(),
        localMcpPath: localMcpPath(),
      }),
    );
  }

  async store(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    const body = await c.req.parseBody();
    const created = await tokens().create(user.id, String(body.name ?? "MCP"));
    const list = await tokens().listFor(user.id);

    return c.html(
      await view(TokensIndex, {
        tokens: mapTokens(list),
        plaintext: created.plaintext,
        createdName: created.name,
        cloudUrl: cloudUrl(),
        localMcpPath: localMcpPath(),
      }),
    );
  }

  async destroy(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    await tokens().revoke(user.id, String(c.req.param("selector")));
    return c.redirect("/tokens");
  }
}

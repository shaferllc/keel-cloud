import type { Ctx } from "@shaferllc/keel/core";
import { auth, view } from "@shaferllc/keel/core";

import type { User } from "../Models/User.js";
import { InviteCode, EmailAllowlist } from "@shaferllc/keel/gates";
import { Site } from "../Models/Site.js";
import { ensureSuperuserFlag, isSuperuser } from "../Services/InviteService.js";
import { randomToken } from "../Support/crypto.js";
import AdminIndex from "../../resources/views/admin/index.js";

export class AdminController {
  private async requireAdmin(c: Ctx): Promise<User | Response> {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");
    await ensureSuperuserFlag(user);
    if (!isSuperuser(user)) return c.text("Forbidden.", 403);
    return user;
  }

  async index(c: Ctx) {
    const user = await this.requireAdmin(c);
    if (user instanceof Response) return user;

    const codes = await InviteCode.newQuery().orderBy("id", "desc").limit(50).get();
    const allowlist = await EmailAllowlist.newQuery().orderBy("id", "desc").limit(50).get();
    const sites = await Site.withoutGlobalScopes().whereNull("deleted_at").orderBy("id", "desc").limit(50).get();

    return c.html(
      await view(AdminIndex, {
        codes: codes.map((x) => ({
          id: x.id,
          code: x.code,
          uses: x.uses,
          max_uses: x.max_uses,
          expires_at: x.expires_at,
        })),
        allowlist: allowlist.map((x) => ({ id: x.id, email: x.email })),
        sites: sites.map((s) => ({
          id: s.id as number,
          name: String(s.name),
          slug: String(s.slug),
          status: String(s.status),
          team_id: Number(s.team_id),
        })),
      }),
    );
  }

  async createInvite(c: Ctx) {
    const user = await this.requireAdmin(c);
    if (user instanceof Response) return user;

    const body = await c.req.parseBody();
    const maxUses = Math.max(1, Number(body.max_uses ?? 1));
    await InviteCode.create({
      code: String(body.code ?? "").trim() || randomToken(9),
      max_uses: maxUses,
      uses: 0,
      created_by: user.id,
      expires_at: null,
    });

    return c.redirect("/admin");
  }

  async allowlist(c: Ctx) {
    const user = await this.requireAdmin(c);
    if (user instanceof Response) return user;

    const body = await c.req.parseBody();
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!email.includes("@")) return c.text("Invalid email.", 422);

    const existing = await EmailAllowlist.newQuery().where("email", email).first();
    if (!existing) {
      await EmailAllowlist.create({ email, created_by: user.id });
    }

    return c.redirect("/admin");
  }

  async suspendSite(c: Ctx) {
    const user = await this.requireAdmin(c);
    if (user instanceof Response) return user;

    const id = Number(c.req.param("id"));
    const row = await Site.withoutGlobalScopes().where("id", id).first();
    if (!row) return c.text("Not found.", 404);

    await Site.withoutGlobalScopes().where("id", id).update({ status: "suspended" });
    return c.redirect("/admin");
  }
}

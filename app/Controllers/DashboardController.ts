import type { Ctx } from "@shaferllc/keel/core";
import { auth, view } from "@shaferllc/keel/core";
import { enableTwoFactor, hasTwoFactor } from "@shaferllc/keel/accounts";

import type { User } from "../Models/User.js";
import { Site } from "../Models/Site.js";
import { ensureSuperuserFlag, isSuperuser } from "../Services/InviteService.js";
import { TeamPlanService } from "../Services/TeamPlanService.js";
import Dashboard from "../../resources/views/dashboard.js";

export class DashboardController {
  async index(c: Ctx) {
    let user = await auth().user<User>();
    if (!user) return c.redirect("/login");
    user = await ensureSuperuserFlag(user);

    const sites = await Site.newQuery().whereNull("deleted_at").orderBy("id", "desc").get();
    const deletedSites = await Site.withoutGlobalScopes()
      .whereNotNull("deleted_at")
      .orderBy("deleted_at", "desc")
      .limit(10)
      .get();
    const planService = new TeamPlanService();
    const team = await planService.currentTeam();
    const plan = team ? await planService.plan(team) : "free";
    const siteLimit = team ? await planService.siteLimit(team) : 1;

    // Scope deleted list to current team when possible
    const teamId = team?.id;
    const deletedForTeam = teamId
      ? deletedSites.filter((s) => s.team_id === teamId)
      : deletedSites;

    return c.html(
      await view(Dashboard, {
        name: user.name,
        twoFactor: hasTwoFactor(user as never),
        isAdmin: isSuperuser(user),
        plan,
        siteLimit,
        sites: sites.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          preset: s.preset,
          status: s.status,
          prod_hostname: s.prod_hostname,
          custom_hostname: s.custom_hostname,
        })),
        deletedSites: deletedForTeam.map((s) => ({
          id: Number(s.id),
          name: String(s.name),
          slug: String(s.slug),
          deleted_at: s.deleted_at != null ? String(s.deleted_at) : null,
        })),
      }),
    );
  }

  async startTwoFactor(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    const setup = await enableTwoFactor(user as never, { issuer: "Keel Cloud" });

    return c.json({
      uri: setup.uri,
      secret: setup.secret,
      recoveryCodes: setup.recoveryCodes,
      next: "POST /two-factor/confirm with a code from your authenticator to turn it on.",
    });
  }
}

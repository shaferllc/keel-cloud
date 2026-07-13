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
    const team = await new TeamPlanService().currentTeam();
    const plan = team ? await new TeamPlanService().plan(team) : "free";

    return c.html(
      await view(Dashboard, {
        name: user.name,
        twoFactor: hasTwoFactor(user as never),
        isAdmin: isSuperuser(user),
        plan,
        sites: sites.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          preset: s.preset,
          status: s.status,
          prod_hostname: s.prod_hostname,
          custom_hostname: s.custom_hostname,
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

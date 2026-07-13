import type { Ctx } from "@shaferllc/keel/core";
import { auth, config, view } from "@shaferllc/keel/core";
import { currentTeamId, memberOf, roleOf, roleAtLeast } from "@shaferllc/keel/teams";
import { BillingError } from "@shaferllc/keel/billing";

import type { User } from "../Models/User.js";
import { Team } from "../Models/Team.js";
import { TeamPlanService } from "../Services/TeamPlanService.js";
import { SiteService } from "../Services/SiteService.js";
import BillingIndex from "../../resources/views/billing/index.js";

const plans = () => new TeamPlanService();

async function requireOwner(c: Ctx): Promise<{ user: User; team: Team } | Response> {
  const user = await auth().user<User>();
  if (!user) return c.redirect("/login");

  let teamId: number;
  try {
    teamId = Number(currentTeamId());
  } catch {
    return c.text("No active team.", 400);
  }

  const team = await Team.find(teamId);
  if (!team) return c.text("Team not found.", 404);

  const role = await roleOf(user.id, team.id);
  if (!role || !roleAtLeast(role, "owner")) {
    return c.text("Only the team owner can manage billing.", 403);
  }

  return { user, team };
}

export class BillingController {
  async index(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    let teamId: number;
    try {
      teamId = Number(currentTeamId());
    } catch {
      return c.text("No active team.", 400);
    }

    const team = await Team.find(teamId);
    if (!team) return c.text("Team not found.", 404);

    const summary = await plans().summarize(team);
    const siteCount = await new SiteService().activeCount();
    const isOwner = await memberOf(user.id, team.id, "owner");
    const sub = await team.subscription();

    return c.html(
      await view(BillingIndex, {
        teamName: team.name,
        plan: summary.plan,
        siteCount,
        siteLimit: summary.siteLimit,
        customDomains: summary.customDomains,
        priceConfigured: summary.priceConfigured,
        isOwner,
        subscribed: await team.subscribed(),
        onGracePeriod: sub?.onGracePeriod() ?? false,
        flash: null,
        error: null,
      }),
    );
  }

  async checkout(c: Ctx) {
    const gate = await requireOwner(c);
    if (gate instanceof Response) return gate;
    const { team } = gate;

    const price = plans().proPrice();
    if (!price) {
      return c.html(
        await view(BillingIndex, {
          teamName: team.name,
          plan: "free",
          siteCount: await new SiteService().activeCount(),
          siteLimit: Number(config("cloud.freeSiteLimit", 1)),
          customDomains: false,
          priceConfigured: false,
          isOwner: true,
          subscribed: false,
          onGracePeriod: false,
          flash: null,
          error: "STRIPE_PRICE_PRO is not configured. Set it in the control-plane env.",
        }),
        422,
      );
    }

    try {
      await team.resolveBillingEmail();
      const base = String(config("app.url", "http://localhost:3000")).replace(/\/$/, "");
      const session = await team.newSubscription("default", price).checkout({
        successUrl: `${base}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${base}/billing`,
        metadata: { team_id: String(team.id) },
        allowPromotionCodes: true,
      });

      if (!session.url) throw new BillingError("Checkout session missing URL.", "stripe");
      return c.redirect(session.url);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Checkout failed.";
      return c.text(message, 500);
    }
  }

  async portal(c: Ctx) {
    const gate = await requireOwner(c);
    if (gate instanceof Response) return gate;
    const { team } = gate;

    if (!team.hasBillingId()) {
      return c.redirect("/billing");
    }

    try {
      const base = String(config("app.url", "http://localhost:3000")).replace(/\/$/, "");
      const session = await team.billingPortal(`${base}/billing`);
      return c.redirect(session.url);
    } catch (err) {
      return c.text(err instanceof Error ? err.message : "Portal failed.", 500);
    }
  }

  async success(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    // Webhook will sync the subscription; refresh after a short delay is fine.
    return c.redirect("/billing?upgraded=1");
  }
}

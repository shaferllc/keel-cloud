import { config } from "@shaferllc/keel/core";
import { currentTeamId } from "@shaferllc/keel/teams";

import { Team } from "../Models/Team.js";

export type Plan = "free" | "pro";

export class TeamPlanService {
  async currentTeam(): Promise<Team | null> {
    try {
      const id = currentTeamId();
      return (await Team.find(Number(id))) ?? null;
    } catch {
      return null;
    }
  }

  async forTeam(teamId: number): Promise<Team | null> {
    return (await Team.find(teamId)) ?? null;
  }

  proPrice(): string {
    // Prefer live env so tests can set STRIPE_PRICE_PRO without reloading config modules.
    return String(process.env.STRIPE_PRICE_PRO || config("cloud.stripePricePro", "")).trim();
  }

  async isPro(team: Team): Promise<boolean> {
    const price = this.proPrice();
    if (!price) return false;
    return team.subscribedToPrice(price);
  }

  async plan(team: Team): Promise<Plan> {
    return (await this.isPro(team)) ? "pro" : "free";
  }

  /**
   * Site creation limit for the team.
   * Pro with `proSiteLimit` 0 → Infinity (unlimited).
   */
  async siteLimit(team: Team): Promise<number> {
    if (await this.isPro(team)) {
      const pro = Number(config("cloud.proSiteLimit", 0));
      return pro > 0 ? pro : Number.POSITIVE_INFINITY;
    }
    return Number(config("cloud.freeSiteLimit", 1));
  }

  async canUseCustomDomain(team: Team): Promise<boolean> {
    return this.isPro(team);
  }

  async summarize(team: Team) {
    const plan = await this.plan(team);
    const limit = await this.siteLimit(team);
    return {
      plan,
      siteLimit: Number.isFinite(limit) ? limit : null,
      customDomains: plan === "pro",
      priceConfigured: Boolean(this.proPrice()),
    };
  }
}

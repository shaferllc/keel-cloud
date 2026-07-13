import type { Ctx } from "@shaferllc/keel/core";
import { runForTeam, teamsFor } from "@shaferllc/keel/teams";

import { User } from "../Models/User.js";
import { Site } from "../Models/Site.js";
import { SiteDeploy } from "../Models/SiteDeploy.js";
import { TokenService } from "../Services/TokenService.js";
import { SiteService, SiteLimitError } from "../Services/SiteService.js";
import { SecretService } from "../Services/SecretService.js";
import { TeamPlanService } from "../Services/TeamPlanService.js";
import { CustomDomainService, CustomDomainError } from "../Services/CustomDomainService.js";

const tokens = () => new TokenService();
const sites = () => new SiteService();
const secrets = () => new SecretService();
const plans = () => new TeamPlanService();
const domains = () => new CustomDomainService();

async function authenticateApi(c: Ctx): Promise<{ user: User; teamId: number } | null> {
  const header = c.req.header("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) return null;

  const userId = await tokens().findUserId(match[1]!.trim());
  if (!userId) return null;

  const user = await User.find(userId);
  if (!user) return null;

  const memberships = await teamsFor(user.id);
  const teamId = memberships[0]?.id;
  if (typeof teamId !== "number") return null;

  return { user, teamId };
}

export class CloudApiController {
  async me(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    return runForTeam(session.teamId, async () => {
      const team = await plans().forTeam(session.teamId);
      const summary = team ? await plans().summarize(team) : null;
      return c.json({
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        team_id: session.teamId,
        plan: summary?.plan ?? "free",
        site_limit: summary?.siteLimit ?? 1,
        custom_domains: summary?.customDomains ?? false,
      });
    });
  }

  async listSites(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    return runForTeam(session.teamId, async () => {
      const list = await Site.newQuery().whereNull("deleted_at").orderBy("id", "desc").get();
      return c.json({
        sites: list.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          preset: s.preset,
          status: s.status,
          storage_path: s.storage_path,
          preview_hostname: s.preview_hostname,
          prod_hostname: s.prod_hostname,
          custom_hostname: s.custom_hostname,
          preview_hostname_status: s.preview_hostname_status,
          prod_hostname_status: s.prod_hostname_status,
          custom_hostname_status: s.custom_hostname_status,
          git_url: s.git_url,
        })),
      });
    });
  }

  async createSite(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    const body = await c.req.json<{ name?: string; preset?: string }>();
    return runForTeam(session.teamId, async () => {
      try {
        const site = await sites().create({
          name: body.name ?? "Untitled",
          preset: body.preset ?? "minimal",
        });
        return c.json({ site }, 201);
      } catch (err) {
        const status = err instanceof SiteLimitError ? 422 : 400;
        return c.json({ error: err instanceof Error ? err.message : "failed" }, status);
      }
    });
  }

  async preview(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    return runForTeam(session.teamId, async () => {
      const site = await Site.newQuery().where("id", Number(c.req.param("id"))).whereNull("deleted_at").first();
      if (!site) return c.json({ error: "not_found" }, 404);
      const deploy = await sites().deploy(site, "preview");
      return c.json({ deploy, hostname: site.preview_hostname });
    });
  }

  async publish(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    const body = await c.req.json<{ confirm?: boolean }>().catch(() => ({ confirm: false }));
    return runForTeam(session.teamId, async () => {
      const site = await Site.newQuery().where("id", Number(c.req.param("id"))).whereNull("deleted_at").first();
      if (!site) return c.json({ error: "not_found" }, 404);
      try {
        const deploy = await sites().deploy(site, "production", { confirm: Boolean(body.confirm) });
        return c.json({ deploy, hostname: site.prod_hostname });
      } catch (err) {
        return c.json({ error: err instanceof Error ? err.message : "failed" }, 422);
      }
    });
  }

  async deploys(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    return runForTeam(session.teamId, async () => {
      const site = await Site.newQuery().where("id", Number(c.req.param("id"))).whereNull("deleted_at").first();
      if (!site) return c.json({ error: "not_found" }, 404);
      const list = await SiteDeploy.newQuery().where("site_id", site.id).orderBy("id", "desc").limit(20).get();
      return c.json({ deploys: list });
    });
  }

  async putSecret(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    const body = await c.req.json<{ key?: string; value?: string }>();
    return runForTeam(session.teamId, async () => {
      const site = await Site.newQuery().where("id", Number(c.req.param("id"))).whereNull("deleted_at").first();
      if (!site) return c.json({ error: "not_found" }, 404);
      await secrets().upsert(site.id, body.key ?? "", body.value ?? "");
      return c.json({ ok: true });
    });
  }

  async getSite(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    return runForTeam(session.teamId, async () => {
      const site = await Site.newQuery().where("id", Number(c.req.param("id"))).whereNull("deleted_at").first();
      if (!site) return c.json({ error: "not_found" }, 404);
      return c.json({
        site: {
          id: site.id,
          name: site.name,
          slug: site.slug,
          preset: site.preset,
          status: site.status,
          keel_version: site.keel_version,
          storage_path: site.storage_path,
          git_url: site.git_url,
          git_html_url: site.git_html_url,
          git_full_name: site.git_full_name,
          preview_hostname: site.preview_hostname,
          prod_hostname: site.prod_hostname,
          custom_hostname: site.custom_hostname,
          preview_hostname_status: site.preview_hostname_status,
          prod_hostname_status: site.prod_hostname_status,
          custom_hostname_status: site.custom_hostname_status,
        },
      });
    });
  }

  async setCustomDomain(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    const body = (await c.req.json<{ hostname?: string; attach?: boolean }>().catch(() => ({}))) as {
      hostname?: string;
      attach?: boolean;
    };
    return runForTeam(session.teamId, async () => {
      const site = await Site.newQuery().where("id", Number(c.req.param("id"))).whereNull("deleted_at").first();
      if (!site) return c.json({ error: "not_found" }, 404);
      try {
        await domains().setHostname(site, String(body.hostname ?? ""));
        let attachLog: string | undefined;
        if (body.attach) {
          const result = await domains().verifyAndAttach(site);
          attachLog = result.log;
        }
        const fresh = (await Site.find(site.id)) ?? site;
        return c.json({
          custom_hostname: fresh.custom_hostname,
          custom_hostname_status: fresh.custom_hostname_status,
          dns: domains().dnsInstructions(fresh),
          attach: attachLog,
        });
      } catch (err) {
        const status = err instanceof CustomDomainError ? 422 : 400;
        return c.json({ error: err instanceof Error ? err.message : "failed" }, status);
      }
    });
  }

  async exportSite(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    return runForTeam(session.teamId, async () => {
      const site = await Site.newQuery().where("id", Number(c.req.param("id"))).whereNull("deleted_at").first();
      if (!site) return c.json({ error: "not_found" }, 404);
      return c.json(await sites().exportManifest(site));
    });
  }

  async exportSql(c: Ctx) {
    const session = await authenticateApi(c);
    if (!session) return c.json({ error: "unauthorized" }, 401);

    return runForTeam(session.teamId, async () => {
      const site = await Site.newQuery().where("id", Number(c.req.param("id"))).whereNull("deleted_at").first();
      if (!site) return c.json({ error: "not_found" }, 404);

      const envParam = String(c.req.query("env") ?? "local");
      const environment =
        envParam === "preview" || envParam === "production" || envParam === "local" ? envParam : "local";

      try {
        const dump = await sites().exportSql(site, environment);
        return new Response(dump.sql, {
          status: 200,
          headers: {
            "content-type": "application/sql; charset=utf-8",
            "content-disposition": `attachment; filename="${dump.filename}"`,
            "x-keel-cloud-dump-source": dump.source,
          },
        });
      } catch (err) {
        return c.json({ error: err instanceof Error ? err.message : "failed" }, 500);
      }
    });
  }
}

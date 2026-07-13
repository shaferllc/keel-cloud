import type { Ctx } from "@shaferllc/keel/core";
import { auth, view } from "@shaferllc/keel/core";
import { currentTeam } from "@shaferllc/keel/teams";

import type { User } from "../Models/User.js";
import { Site } from "../Models/Site.js";
import { SiteDeploy } from "../Models/SiteDeploy.js";
import { SiteService, SiteLimitError } from "../Services/SiteService.js";
import { SecretService } from "../Services/SecretService.js";
import { TeamPlanService } from "../Services/TeamPlanService.js";
import { CustomDomainService } from "../Services/CustomDomainService.js";
import { PRESETS } from "../../config/cloud.js";
import SitesIndex from "../../resources/views/sites/index.js";
import SiteShow from "../../resources/views/sites/show.js";
import SiteNew from "../../resources/views/sites/new.js";

const sites = () => new SiteService();
const secrets = () => new SecretService();
const plans = () => new TeamPlanService();
const domains = () => new CustomDomainService();

async function renderShow(
  c: Ctx,
  site: Site,
  flash: string | null = null,
  error: string | null = null,
  opts: { justCreated?: boolean } = {},
) {
  const deploys = await SiteDeploy.newQuery()
    .where("site_id", site.id)
    .orderBy("id", "desc")
    .limit(10)
    .get();
  const secretKeys = await secrets().listKeys(site.id);
  const team = await plans().currentTeam();
  const summary = team
    ? await plans().summarize(team)
    : { plan: "free" as const, customDomains: false };
  const dns = site.custom_hostname ? domains().dnsInstructions(site) : null;

  return c.html(
    await view(SiteShow, {
      site: {
        id: site.id,
        name: site.name,
        slug: site.slug,
        preset: site.preset,
        status: site.status,
        keel_version: site.keel_version,
        git_url: site.git_url,
        storage_path: site.storage_path,
        git_html_url: site.git_html_url,
        git_full_name: site.git_full_name,
        preview_hostname: site.preview_hostname,
        prod_hostname: site.prod_hostname,
        preview_hostname_status: site.preview_hostname_status,
        prod_hostname_status: site.prod_hostname_status,
        preview_d1_database_id: site.preview_d1_database_id,
        prod_d1_database_id: site.prod_d1_database_id,
        custom_hostname: site.custom_hostname,
        custom_hostname_status: site.custom_hostname_status,
      },
      deploys: deploys.map((d) => ({
        id: d.id,
        environment: d.environment,
        status: d.status,
        commit_sha: d.commit_sha,
        logs: d.logs,
        error: d.error,
        created_at: d.created_at,
      })),
      secretKeys,
      plan: summary.plan,
      canCustomDomain: summary.customDomains,
      dns,
      flash,
      error,
      justCreated: opts.justCreated ?? false,
    }),
  );
}

export class SiteController {
  async index(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    const list = await Site.newQuery().whereNull("deleted_at").orderBy("id", "desc").get();

    return c.html(
      await view(SitesIndex, {
        sites: list.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          preset: s.preset,
          status: s.status,
          prod_hostname: s.prod_hostname,
          custom_hostname: s.custom_hostname,
        })),
        teamId: typeof currentTeam() === "number" ? (currentTeam() as number) : null,
      }),
    );
  }

  async create(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    let atLimit = false;
    try {
      await sites().assertCanCreate();
    } catch (err) {
      atLimit = err instanceof SiteLimitError;
    }
    return c.html(await view(SiteNew, { presets: [...PRESETS], error: null, atLimit }));
  }

  async store(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");

    const body = await c.req.parseBody();
    try {
      const site = await sites().create({
        name: String(body.name ?? ""),
        preset: String(body.preset ?? "minimal"),
      });
      return c.redirect(`/sites/${site.id}?created=1`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not create site.";
      return c.html(
        await view(SiteNew, {
          presets: [...PRESETS],
          error: message,
          atLimit: err instanceof SiteLimitError,
        }),
        err instanceof SiteLimitError ? 422 : 400,
      );
    }
  }

  async show(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");

    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);
    const justCreated = String(c.req.query("created") ?? "") === "1";
    return renderShow(c, site, null, null, { justCreated });
  }

  async setCustomDomain(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);

    const body = await c.req.parseBody();
    try {
      await domains().setHostname(site, String(body.hostname ?? ""));
      const fresh = (await Site.find(site.id)) ?? site;
      return renderShow(c, fresh, "Custom hostname saved. Add the CNAME, then attach.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save hostname.";
      return renderShow(c, site, null, message);
    }
  }

  async attachCustomDomain(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);

    try {
      const result = await domains().verifyAndAttach(site);
      const fresh = (await Site.find(site.id)) ?? site;
      return renderShow(c, fresh, result.log);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Attach failed.";
      return renderShow(c, site, null, message);
    }
  }

  async clearCustomDomain(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);

    try {
      await domains().clear(site);
      const fresh = (await Site.find(site.id)) ?? site;
      return renderShow(c, fresh, "Custom domain cleared.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Clear failed.";
      return renderShow(c, site, null, message);
    }
  }

  async preview(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);
    await sites().deploy(site, "preview");
    return c.redirect(`/sites/${site.id}`);
  }

  async publish(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);

    const body = await c.req.parseBody();
    const confirm =
      String(body.confirm ?? "") === "1" || String(body.confirm ?? "") === "true";
    try {
      await sites().deploy(site, "production", { confirm });
    } catch (err) {
      return c.text(err instanceof Error ? err.message : "Publish failed.", 422);
    }
    return c.redirect(`/sites/${site.id}`);
  }

  async storeSecret(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);

    const body = await c.req.parseBody();
    await secrets().upsert(site.id, String(body.key ?? ""), String(body.value ?? ""));
    return c.redirect(`/sites/${site.id}`);
  }

  async destroySecret(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);

    const body = await c.req.parseBody();
    await secrets().remove(site.id, String(body.key ?? ""));
    return c.redirect(`/sites/${site.id}`);
  }

  async exportSite(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);
    return c.json(await sites().exportManifest(site));
  }

  async exportSql(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);

    const envParam = String(c.req.query("env") ?? "local");
    const environment =
      envParam === "preview" || envParam === "production" || envParam === "local"
        ? envParam
        : "local";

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
      return c.text(err instanceof Error ? err.message : "SQL export failed.", 500);
    }
  }

  async destroy(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const site = await Site.newQuery()
      .where("id", Number(c.req.param("id")))
      .whereNull("deleted_at")
      .first();
    if (!site) return c.text("Site not found.", 404);

    const body = await c.req.parseBody();
    if (String(body.confirm_delete ?? "") !== "1") {
      return renderShow(c, site, null, "Confirm soft-delete to continue.");
    }

    await sites().softDelete(site);
    return c.redirect("/dashboard");
  }

  async restore(c: Ctx) {
    if (!(await auth().user())) return c.redirect("/login");
    const row = await Site.withoutGlobalScopes()
      .where("id", Number(c.req.param("id")))
      .whereNotNull("deleted_at")
      .first();
    if (!row) return c.text("Deleted site not found.", 404);

    try {
      const site = await Site.fromRow(row as Record<string, unknown>);
      const restored = await sites().restore(site);
      return c.redirect(`/sites/${restored.id}`);
    } catch (err) {
      return c.text(err instanceof Error ? err.message : "Restore failed.", 422);
    }
  }
}

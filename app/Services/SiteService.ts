import { rmSync } from "node:fs";
import { config } from "@shaferllc/keel/core";

import { Site } from "../Models/Site.js";
import { SiteDeploy } from "../Models/SiteDeploy.js";
import type { Preset } from "../../config/cloud.js";
import { PRESETS } from "../../config/cloud.js";
import { slugify } from "../Support/crypto.js";
import { SiteProvisionerService, siteStorageDir } from "./SiteProvisionerService.js";
import { CloudflareDeployService } from "./CloudflareDeployService.js";
import { TeamPlanService } from "./TeamPlanService.js";
import { CustomDomainService } from "./CustomDomainService.js";

/** Hostnames land on *.keeljs.cloud — keep platform labels free. */
const RESERVED_SITE_SLUGS = new Set([
  "app",
  "www",
  "api",
  "mail",
  "sites",
  "preview",
  "admin",
  "status",
  "docs",
  "mcp",
  "cdn",
  "static",
  "assets",
]);

export class SiteLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SiteLimitError";
  }
}

export class SiteService {
  constructor(
    private provisioner = new SiteProvisionerService(),
    private deployer = new CloudflareDeployService(),
    private plans = new TeamPlanService(),
    private customDomains = new CustomDomainService(),
  ) {}

  async activeCount(): Promise<number> {
    const rows = await Site.newQuery().whereNull("deleted_at").get();
    return rows.length;
  }

  async assertCanCreate(): Promise<void> {
    const team = await this.plans.currentTeam();
    const limit = team
      ? await this.plans.siteLimit(team)
      : Number(config("cloud.freeSiteLimit", 1));
    const count = await this.activeCount();
    if (count >= limit) {
      const isPro = team ? await this.plans.isPro(team) : false;
      throw new SiteLimitError(
        isPro
          ? `Pro plan allows ${limit} site${limit === 1 ? "" : "s"}.`
          : `Free tier allows ${Number.isFinite(limit) ? limit : 1} site${limit === 1 ? "" : "s"}. Upgrade to Pro for more.`,
      );
    }
  }

  async uniqueSlug(base: string): Promise<string> {
    let slug = slugify(base);
    if (!slug || RESERVED_SITE_SLUGS.has(slug)) {
      slug = `site-${slug || "app"}`;
    }
    let n = 0;
    while (
      RESERVED_SITE_SLUGS.has(slug) ||
      (await Site.withoutGlobalScopes().where("slug", slug).first())
    ) {
      n += 1;
      slug = `${slugify(base) || "site"}-${n}`;
    }
    return slug;
  }

  async create(input: { name: string; preset: string }): Promise<Site> {
    await this.assertCanCreate();

    const preset = input.preset as Preset;
    if (!PRESETS.includes(preset)) {
      throw new Error(`Unknown preset "${input.preset}".`);
    }

    const slug = await this.uniqueSlug(input.name);
    const domain = String(config("cloud.sitesDomain", "keeljs.cloud"));
    const keelVersion = String(config("cloud.keelVersion", "0.83.1"));
    const previewHostname = `preview-${slug}.${domain}`;

    const site = await Site.create({
      name: input.name.trim() || "Untitled",
      slug,
      preset,
      keel_version: keelVersion,
      status: "draft",
      git_url: null,
      storage_path: null,
      git_full_name: null,
      git_html_url: null,
      preview_hostname: previewHostname,
      prod_hostname: `${slug}.${domain}`,
      preview_worker: `kc-preview-${slug}`,
      prod_worker: `kc-${slug}`,
    });

    try {
      const provisioned = await this.provisioner.provision({
        slug,
        preset,
        keelVersion,
        previewHostname,
      });

      await site.update({
        storage_path: provisioned.storagePath,
        git_url: provisioned.gitUrl,
        ...(provisioned.gitFullName
          ? {
              git_full_name: provisioned.gitFullName,
              git_html_url: provisioned.gitHtmlUrl ?? provisioned.gitUrl,
            }
          : {}),
      });
    } catch (err) {
      await site.update({
        status: "deleted",
        deleted_at: new Date().toISOString(),
      });
      try {
        rmSync(siteStorageDir(slug), { recursive: true, force: true });
      } catch {
        /* ignore cleanup errors */
      }
      throw err;
    }

    return site;
  }

  async softDelete(site: Site): Promise<void> {
    try {
      await this.customDomains.detachBestEffort(site);
      const logs = await this.deployer.detachHostnames(site);
      void logs;
    } catch {
      /* best-effort detach */
    }

    await site.update({
      status: "deleted",
      deleted_at: new Date().toISOString(),
      preview_hostname_status: "detached",
      prod_hostname_status: "detached",
      custom_hostname_status: site.custom_hostname ? "detached" : null,
    });
  }

  /** Undo soft-delete within the retention window (URLs stay detached until redeploy). */
  async restore(site: Site): Promise<Site> {
    if (!site.deleted_at) return site;
    await this.assertCanCreate();
    await site.update({
      status: "draft",
      deleted_at: null,
      preview_hostname_status: null,
      prod_hostname_status: null,
      custom_hostname_status: site.custom_hostname ? "pending" : null,
    });
    return (await Site.find(site.id)) ?? site;
  }

  async deploy(site: Site, environment: "preview" | "production", opts: { confirm?: boolean } = {}) {
    if (environment === "production" && !opts.confirm) {
      throw new Error("Publish requires confirm=true.");
    }

    const deploy = await SiteDeploy.create({
      site_id: site.id,
      environment,
      status: "building",
      commit_sha: "pending",
      logs: `Starting ${environment} deploy for ${site.slug}…\n`,
    });

    try {
      // Reload so D1 ids from prior deploys are current
      const fresh = (await Site.find(site.id)) ?? site;
      const result = await this.deployer.deploy(fresh, environment);

      await deploy.update({
        status: "live",
        commit_sha: result.commitSha,
        logs: `${deploy.logs ?? ""}${result.logs}\nmode=${result.mode}\n`,
      });

      await fresh.update({
        status: environment === "production" ? "live" : "preview",
      });

      return deploy;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await deploy.update({
        status: "failed",
        error: message,
        logs: `${deploy.logs ?? ""}${message}\n`,
      });
      throw err;
    }
  }

  async exportManifest(site: Site) {
    return {
      name: site.name,
      slug: site.slug,
      preset: site.preset,
      keel_version: site.keel_version,
      git_url: site.git_url,
      storage_path: site.storage_path,
      git_html_url: site.git_html_url,
      git_full_name: site.git_full_name,
      preview_hostname: site.preview_hostname,
      prod_hostname: site.prod_hostname,
      custom_hostname: site.custom_hostname,
      preview_hostname_status: site.preview_hostname_status,
      prod_hostname_status: site.prod_hostname_status,
      custom_hostname_status: site.custom_hostname_status,
      preview_worker_domain_id: site.preview_worker_domain_id,
      prod_worker_domain_id: site.prod_worker_domain_id,
      custom_worker_domain_id: site.custom_worker_domain_id,
      preview_d1_database_id: site.preview_d1_database_id,
      prod_d1_database_id: site.prod_d1_database_id,
      status: site.status,
      sql_export: {
        local: `/sites/${site.id}/export/sql?env=local`,
        preview: `/sites/${site.id}/export/sql?env=preview`,
        production: `/sites/${site.id}/export/sql?env=production`,
        api: `/api/v1/sites/${site.id}/export/sql?env=local|preview|production`,
      },
      note: "Clone storage_path / git_url for code. Download .sql dumps for data.",
    };
  }

  async exportSql(site: Site, environment: "local" | "preview" | "production") {
    const { SqlDumpService } = await import("./SqlDumpService.js");
    return new SqlDumpService().dump(site, environment);
  }
}

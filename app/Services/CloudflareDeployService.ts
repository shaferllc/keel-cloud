import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { config } from "@shaferllc/keel/core";

import type { Site } from "../Models/Site.js";
import type { Preset } from "../../config/cloud.js";
import { PRESETS_WITH_CSS, PRESETS_WITH_D1 } from "../../config/cloud.js";
import { CloudflareClient, cloudflare, cloudflareConfigured } from "./cloudflare.js";
import { SiteProvisionerService } from "./SiteProvisionerService.js";
import { SecretService } from "./SecretService.js";

export type DeployResult = {
  mode: "cloudflare" | "stub";
  commitSha: string;
  logs: string;
  d1DatabaseId?: string | null;
  hostname?: string | null;
  hostnameStatus?: string | null;
};

/**
 * Preview/Publish: wrangler deploy when CF creds exist, otherwise stub.
 * After deploy, attaches Workers Custom Domain for the site hostname.
 */
export class CloudflareDeployService {
  constructor(
    private provisioner = new SiteProvisionerService(),
    private secrets = new SecretService(),
  ) {}

  private cf(): CloudflareClient {
    return cloudflare();
  }
  async deploy(site: Site, environment: "preview" | "production"): Promise<DeployResult> {
    const logs: string[] = [];
    const storagePath = site.storage_path;
    if (!storagePath || !existsSync(storagePath)) {
      throw new Error("Site has no storage path — recreate the site to scaffold source.");
    }

    const deps = this.provisioner.ensureDependencies(storagePath);
    logs.push(deps.output);
    if (!deps.ok) throw new Error(`npm install failed:\n${deps.output}`);

    const hostname = environment === "preview" ? site.preview_hostname : site.prod_hostname;

    if (!cloudflareConfigured()) {
      const sha = this.provisioner.headSha(storagePath) ?? `stub-${Date.now().toString(36)}`;
      logs.push("CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN not set — stub deploy.");
      logs.push(`Hostname route skipped for ${hostname} (CF not configured).`);
      await this.setHostnameStatus(site, environment, "skipped", null);
      return {
        mode: "stub",
        commitSha: sha,
        logs: logs.join("\n"),
        hostname,
        hostnameStatus: "skipped",
      };
    }

    const workerName = environment === "preview" ? site.preview_worker : site.prod_worker;
    if (!workerName) throw new Error("Site is missing worker name.");

    let d1Id =
      environment === "preview" ? site.preview_d1_database_id : site.prod_d1_database_id;

    const preset = site.preset as Preset;
    const needsD1 = PRESETS_WITH_D1.includes(preset);

    if (needsD1 && !d1Id) {
      const dbName = `${workerName}-db`.slice(0, 60);
      const created = await this.cf().createD1Database(dbName);
      d1Id = created.uuid;
      logs.push(`Created D1 ${dbName} → ${d1Id}`);
      if (environment === "preview") {
        await site.update({ preview_d1_database_id: d1Id });
      } else {
        await site.update({ prod_d1_database_id: d1Id });
      }
    }

    this.patchWrangler(storagePath, workerName, d1Id, needsD1);
    logs.push(`Patched wrangler.jsonc name=${workerName}`);

    if (PRESETS_WITH_CSS.includes(preset)) {
      const css = this.provisioner.run("npm", ["run", "css:build"], storagePath);
      logs.push(css.ok ? "css:build ok" : `css:build:\n${css.output}`);
      if (!css.ok) throw new Error(`css:build failed:\n${css.output}`);
    }

    const cfEnv = {
      CLOUDFLARE_API_TOKEN: String(process.env.CLOUDFLARE_API_TOKEN ?? ""),
      CLOUDFLARE_ACCOUNT_ID: String(process.env.CLOUDFLARE_ACCOUNT_ID ?? ""),
    };

    const deploy = this.provisioner.run("npx", ["wrangler", "deploy"], storagePath, cfEnv);
    logs.push(deploy.output || (deploy.ok ? "wrangler deploy ok" : "wrangler deploy failed"));
    if (!deploy.ok) throw new Error(`wrangler deploy failed:\n${deploy.output}`);

    if (needsD1 && d1Id) {
      const migrate = this.provisioner.run("npx", ["tsx", "bin/keel.ts", "migrate"], storagePath, {
        ...cfEnv,
        DB_CONNECTION: "d1",
        D1_DATABASE_ID: d1Id,
      });
      logs.push(migrate.ok ? "migrate ok" : `migrate:\n${migrate.output}`);
      if (!migrate.ok) throw new Error(`migrate failed:\n${migrate.output}`);
    }

    const secretLogs = await this.pushSecrets(storagePath, site.id, cfEnv);
    logs.push(secretLogs);

    const hostnameResult = await this.attachHostname(site, environment, workerName, hostname);
    logs.push(hostnameResult.log);

    const sha = this.provisioner.headSha(storagePath) ?? "unknown";
    return {
      mode: "cloudflare",
      commitSha: sha,
      logs: logs.join("\n"),
      d1DatabaseId: d1Id,
      hostname,
      hostnameStatus: hostnameResult.status,
    };
  }

  async detachHostnames(site: Site): Promise<string[]> {
    const logs: string[] = [];
    if (!cloudflareConfigured()) return ["hostname detach skipped (CF not configured)"];

    for (const [label, domainId] of [
      ["preview", site.preview_worker_domain_id],
      ["prod", site.prod_worker_domain_id],
      ["custom", site.custom_worker_domain_id],
    ] as const) {
      if (!domainId) continue;
      try {
        await this.cf().detachWorkerDomain(domainId);
        logs.push(`Detached ${label} domain ${domainId}`);
      } catch (err) {
        logs.push(
          `Detach ${label} domain failed: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }
    return logs;
  }

  private async attachHostname(
    site: Site,
    environment: "preview" | "production",
    workerName: string,
    hostname: string | null,
  ): Promise<{ status: string; log: string }> {
    if (!hostname) {
      await this.setHostnameStatus(site, environment, "failed", null);
      return { status: "failed", log: "No hostname configured on site." };
    }

    const platformZone = String(
      config("cloud.cloudflareSitesZoneName", config("cloud.sitesDomain", "sites.keeljs.cloud")),
    );

    const logs: string[] = [];

    try {
      const platform = await this.attachOne(hostname, workerName, platformZone);
      if (!platform.ok) {
        await this.setHostnameStatus(site, environment, platform.status, null);
        return { status: platform.status, log: platform.log };
      }

      await this.setHostnameStatus(site, environment, "ready", platform.domainId);
      logs.push(platform.log);

      // Production: also attach custom hostname when set (Pro feature).
      if (environment === "production" && site.custom_hostname) {
        const custom = await this.attachCustom(site, workerName);
        logs.push(custom.log);
      }

      return { status: "ready", log: logs.join("\n") };
    } catch (err) {
      await this.setHostnameStatus(site, environment, "failed", null);
      throw new Error(
        `Hostname attach failed for ${hostname}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  private async attachCustom(
    site: Site,
    workerName: string,
  ): Promise<{ status: string; log: string }> {
    const { zoneCandidates } = await import("@shaferllc/keel/hosting");
    const hostname = site.custom_hostname!;
    let zone: { id: string; name: string } | null = null;
    for (const candidate of zoneCandidates(hostname)) {
      zone = await this.cf().resolveZoneId(candidate);
      if (zone) break;
    }
    if (!zone) {
      await site.update({ custom_hostname_status: "pending" });
      return {
        status: "pending",
        log: `Custom hostname ${hostname} pending — zone not on Cloudflare account.`,
      };
    }

    try {
      const attached = await this.cf().attachWorkerDomain({
        hostname,
        service: workerName,
        zoneId: zone.id,
        zoneName: zone.name,
      });
      await site.update({
        custom_hostname_status: "ready",
        custom_worker_domain_id: attached.id,
      });
      return {
        status: "ready",
        log: `Attached custom https://${hostname} → ${workerName} (domain_id=${attached.id})`,
      };
    } catch (err) {
      await site.update({ custom_hostname_status: "failed" });
      return {
        status: "failed",
        log: `Custom hostname attach failed: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  private async attachOne(
    hostname: string,
    workerName: string,
    zoneName: string,
  ): Promise<{ ok: boolean; status: string; log: string; domainId: string | null }> {
    const zone = await this.cf().resolveZoneId(zoneName);
    if (!zone) {
      return {
        ok: false,
        status: "pending",
        domainId: null,
        log: `Zone "${zoneName}" not found — worker deployed but hostname not attached. Add the zone to Cloudflare or set CLOUDFLARE_SITES_ZONE_ID.`,
      };
    }

    const attached = await this.cf().attachWorkerDomain({
      hostname,
      service: workerName,
      zoneId: zone.id,
      zoneName: zone.name,
    });

    return {
      ok: true,
      status: "ready",
      domainId: attached.id,
      log: `Attached https://${hostname} → ${workerName} (domain_id=${attached.id})`,
    };
  }

  private async setHostnameStatus(
    site: Site,
    environment: "preview" | "production",
    status: string,
    domainId: string | null,
  ) {
    if (environment === "preview") {
      await site.update({
        preview_hostname_status: status,
        ...(domainId !== null ? { preview_worker_domain_id: domainId } : {}),
      });
    } else {
      await site.update({
        prod_hostname_status: status,
        ...(domainId !== null ? { prod_worker_domain_id: domainId } : {}),
      });
    }
  }

  private patchWrangler(
    storagePath: string,
    workerName: string,
    d1Id: string | null | undefined,
    needsD1: boolean,
  ) {
    const path = join(storagePath, "wrangler.jsonc");
    if (!existsSync(path)) throw new Error("wrangler.jsonc missing in site storage");

    let text = readFileSync(path, "utf8");
    text = text.replace(/"name"\s*:\s*"[^"]*"/, `"name": "${workerName}"`);
    if (needsD1 && d1Id) {
      text = text.replace(/"database_id"\s*:\s*"[^"]*"/, `"database_id": "${d1Id}"`);
      text = text.replace(/"database_name"\s*:\s*"[^"]*"/, `"database_name": "${workerName}"`);
    }
    writeFileSync(path, text);
  }

  private async pushSecrets(
    storagePath: string,
    siteId: number,
    cfEnv: NodeJS.ProcessEnv,
  ): Promise<string> {
    const resolved = await this.secrets.resolve(siteId);
    const envPath = join(storagePath, ".env");
    if (existsSync(envPath)) {
      const match = /^APP_KEY=(.*)$/m.exec(readFileSync(envPath, "utf8"));
      if (match?.[1]) resolved.APP_KEY = match[1].replace(/^"|"$/g, "");
    }

    const lines: string[] = [];
    for (const [key, value] of Object.entries(resolved)) {
      if (!value) continue;
      const put = this.provisioner.run(
        "bash",
        ["-lc", `printf %s ${JSON.stringify(value)} | npx wrangler secret put ${JSON.stringify(key)}`],
        storagePath,
        cfEnv,
      );
      lines.push(put.ok ? `secret ${key} ok` : `secret ${key} failed: ${put.output}`);
    }
    return lines.length ? lines.join("\n") : "no secrets to inject";
  }
}

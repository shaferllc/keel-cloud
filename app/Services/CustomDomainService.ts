import { config } from "@shaferllc/keel/core";
import {
  normalizeHostname,
  isValidHostname,
  zoneCandidates,
} from "@shaferllc/keel/hosting";

import type { Site } from "../Models/Site.js";
import type { Team } from "../Models/Team.js";
import { TeamPlanService } from "./TeamPlanService.js";
import { cloudflare, cloudflareConfigured } from "./cloudflare.js";

export class CustomDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CustomDomainError";
  }
}

export { normalizeHostname, isValidHostname, zoneCandidates };

export class CustomDomainService {
  constructor(private plans = new TeamPlanService()) {}

  platformTarget(site: Site): string {
    const domain = String(config("cloud.sitesDomain", "sites.keeljs.cloud"));
    return site.prod_hostname ?? `${site.slug}.${domain}`;
  }

  dnsInstructions(site: Site): { type: string; name: string; target: string; note: string } {
    const hostname = site.custom_hostname ?? "";
    return {
      type: "CNAME",
      name: hostname,
      target: this.platformTarget(site),
      note: "Point your hostname at the platform prod URL. The zone must also exist on the Keel Cloud Cloudflare account for Workers Custom Domain attach.",
    };
  }

  async assertPro(): Promise<Team> {
    const team = await this.plans.currentTeam();
    if (!team) throw new CustomDomainError("No active team.");
    if (!(await this.plans.canUseCustomDomain(team))) {
      throw new CustomDomainError("Custom domains require Keel Cloud Pro. Upgrade at /billing.");
    }
    return team;
  }

  async setHostname(site: Site, raw: string): Promise<Site> {
    await this.assertPro();

    const hostname = normalizeHostname(raw);
    if (!hostname || !isValidHostname(hostname)) {
      throw new CustomDomainError("Enter a valid hostname (e.g. app.example.com).");
    }

    const platform = String(config("cloud.sitesDomain", "sites.keeljs.cloud")).toLowerCase();
    if (hostname === platform || hostname.endsWith(`.${platform}`)) {
      throw new CustomDomainError("That hostname is reserved for the platform.");
    }

    const cf = cloudflare();
    if (site.custom_worker_domain_id && cloudflareConfigured()) {
      try {
        await cf.detachWorkerDomain(site.custom_worker_domain_id);
      } catch {
        /* best-effort */
      }
    }

    await site.update({
      custom_hostname: hostname,
      custom_hostname_status: "pending",
      custom_worker_domain_id: null,
    });

    return site;
  }

  async clear(site: Site): Promise<Site> {
    await this.assertPro();

    if (site.custom_worker_domain_id && cloudflareConfigured()) {
      try {
        await cloudflare().detachWorkerDomain(site.custom_worker_domain_id);
      } catch {
        /* best-effort */
      }
    }

    await site.update({
      custom_hostname: null,
      custom_hostname_status: null,
      custom_worker_domain_id: null,
    });

    return site;
  }

  async verifyAndAttach(site: Site): Promise<{ status: string; log: string }> {
    await this.assertPro();

    const hostname = site.custom_hostname;
    if (!hostname) throw new CustomDomainError("No custom hostname set.");

    const worker = site.prod_worker;
    if (!worker) throw new CustomDomainError("Site is missing a production worker name.");

    if (!cloudflareConfigured()) {
      await site.update({ custom_hostname_status: "pending" });
      return {
        status: "pending",
        log: "Cloudflare is not configured on the control plane — hostname saved as pending.",
      };
    }

    const cf = cloudflare();
    let zone: { id: string; name: string } | null = null;
    for (const candidate of zoneCandidates(hostname)) {
      zone = await cf.resolveZoneId(candidate);
      if (zone) break;
    }

    if (!zone) {
      await site.update({ custom_hostname_status: "pending" });
      return {
        status: "pending",
        log: `No Cloudflare zone found for ${hostname}. Add the domain to the Keel Cloud Cloudflare account, then retry attach.`,
      };
    }

    try {
      const attached = await cf.attachWorkerDomain({
        hostname,
        service: worker,
        zoneId: zone.id,
        zoneName: zone.name,
      });

      await site.update({
        custom_hostname_status: "ready",
        custom_worker_domain_id: attached.id,
      });

      return {
        status: "ready",
        log: `Attached https://${hostname} → ${worker} (domain_id=${attached.id})`,
      };
    } catch (err) {
      await site.update({ custom_hostname_status: "failed" });
      throw new CustomDomainError(
        `Attach failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async detachBestEffort(site: Site): Promise<void> {
    if (!site.custom_worker_domain_id || !cloudflareConfigured()) return;
    try {
      await cloudflare().detachWorkerDomain(site.custom_worker_domain_id);
    } catch {
      /* ignore */
    }
  }
}

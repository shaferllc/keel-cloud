import { config } from "@shaferllc/keel/core";
import {
  CloudflareClient,
  cloudflareConfigured as cfConfigured,
  type CloudflareCredentials,
} from "@shaferllc/keel/hosting";

/** Cloud credentials from keel-cloud config. */
export function cloudCredentials(): CloudflareCredentials {
  const pinnedZoneId = String(config("cloud.cloudflareSitesZoneId", ""));
  const pinnedZoneName = String(
    config("cloud.cloudflareSitesZoneName", config("cloud.sitesDomain", "sites.keeljs.cloud")),
  );
  return {
    accountId: String(config("cloud.cloudflareAccountId", "")),
    apiToken: String(config("cloud.cloudflareApiToken", "")),
    ...(pinnedZoneId ? { pinnedZoneId, pinnedZoneName } : {}),
  };
}

export function cloudflareConfigured(): boolean {
  return cfConfigured(cloudCredentials());
}

export function cloudflare(): CloudflareClient {
  return new CloudflareClient(cloudCredentials());
}

export { CloudflareClient };
export type { WorkerDomain } from "@shaferllc/keel/hosting";

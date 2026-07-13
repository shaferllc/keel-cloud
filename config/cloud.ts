import { env } from "@shaferllc/keel/core";

export const PRESETS = ["minimal", "api", "app", "saas"] as const;
export type Preset = (typeof PRESETS)[number];

export const PRESETS_WITH_D1: Preset[] = ["api", "app", "saas"];
export const PRESETS_WITH_CSS: Preset[] = ["minimal", "app", "saas"];

export default {
  sitesDomain: env("CLOUD_SITES_DOMAIN", "keeljs.cloud"),
  freeSiteLimit: Number(env("CLOUD_FREE_SITE_LIMIT", 1)),
  /** 0 = unlimited */
  proSiteLimit: Number(env("CLOUD_PRO_SITE_LIMIT", 0)),
  /** Stripe Price id for Keel Cloud Pro (e.g. price_…). Empty = Pro unavailable. */
  stripePricePro: env("STRIPE_PRICE_PRO", ""),
  superuserEmails: String(env("CLOUD_SUPERUSER_EMAILS", ""))
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  /** Pinned Keel version stamped onto new sites (upgrade is explicit later). */
  keelVersion: env("CLOUD_KEEL_VERSION", "0.83.1"),
  /**
   * What goes into the site's package.json for `@shaferllc/keel`.
   * Local monorepo default points at the sibling framework package.
   */
  keelPackageSpec: env("CLOUD_KEEL_PACKAGE", "file:../../../../keel"),
  sitesStorage: env("CLOUD_SITES_STORAGE", "storage/sites"),
  skipNpmInstall: ["1", "true", "yes"].includes(
    String(env("CLOUD_SKIP_NPM_INSTALL", "")).toLowerCase(),
  ),
  cloudflareAccountId: env("CLOUDFLARE_ACCOUNT_ID", ""),
  cloudflareApiToken: env("CLOUDFLARE_API_TOKEN", ""),
  /** Optional pin; otherwise resolved from zone name via CF API. */
  cloudflareSitesZoneId: env("CLOUDFLARE_SITES_ZONE_ID", ""),
  cloudflareSitesZoneName: env(
    "CLOUDFLARE_SITES_ZONE_NAME",
    env("CLOUD_SITES_DOMAIN", "keeljs.cloud"),
  ),
  /** GitHub org — when set, new sites get a private repo under the org (else file:// local git). */
  githubToken: env("GITHUB_TOKEN", ""),
  githubOrg: env("GITHUB_ORG", ""),
  githubApiUrl: env("GITHUB_API_URL", "https://api.github.com"),
  githubRepoPrivate: env("GITHUB_REPO_PRIVATE", "true"),
  presets: PRESETS,
};

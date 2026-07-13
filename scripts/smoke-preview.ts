import { createApplication } from "../bootstrap/app.js";
import { db, config } from "@shaferllc/keel/core";
import { runForTeam } from "@shaferllc/keel/teams";
import { SiteService } from "../app/Services/SiteService.js";
import { Site } from "../app/Models/Site.js";
import { cloudflareConfigured } from "../app/Services/cloudflare.js";

async function main() {
  await createApplication();
  console.log("cf_configured=", cloudflareConfigured());
  console.log("account=", config("cloud.cloudflareAccountId"));
  console.log("zone=", config("cloud.cloudflareSitesZoneId"), config("cloud.cloudflareSitesZoneName"));

  const team = await db("teams").first();
  if (!team) throw new Error("no team — register a user first");
  console.log("team=", team.id, team.name);

  const slug = `smoke-${Date.now().toString(36)}`;
  const site = await runForTeam(team.id as number, () =>
    new SiteService().create({ name: slug, preset: "minimal" }),
  );
  console.log("site=", site.id, site.slug, site.storage_path, site.preview_hostname);

  try {
    const deploy = await runForTeam(team.id as number, () =>
      new SiteService().deploy(site, "preview"),
    );
    console.log("status=", deploy.status);
    console.log("--- logs ---");
    console.log(deploy.logs);
  } catch (err) {
    console.error("DEPLOY FAILED:", err instanceof Error ? err.message : err);
  }

  const refreshed = await runForTeam(team.id as number, () => Site.find(site.id));
  console.log("hostname_status=", refreshed?.preview_hostname_status);
  console.log("url=", refreshed?.preview_hostname ? `https://${refreshed.preview_hostname}` : null);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

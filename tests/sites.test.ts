import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

import { HttpKernel, testClient, db } from "@shaferllc/keel/core";
import { runForTeam } from "@shaferllc/keel/teams";

import { createApplication } from "../bootstrap/app.js";
import { SiteService } from "../app/Services/SiteService.js";
import { Site } from "../app/Models/Site.js";

test("creating a site scaffolds preset source and a git repo", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));

  const code = `site-${crypto.randomUUID().slice(0, 8)}`;
  await db("invite_codes").insert({
    code,
    max_uses: 10,
    uses: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  const email = `builder+${crypto.randomUUID()}@example.com`;
  const registered = await client.form("/register", {
    name: "Builder",
    email,
    password: "correct horse battery",
    invite_code: code,
  });
  assert.equal(registered.status, 302);

  // Resolve team from DB after register
  const user = await db("users").where("email", email).first();
  assert.ok(user);
  const membership = await db("team_memberships").where("user_id", user.id).first();
  assert.ok(membership);

  const site = await runForTeam(membership.team_id as number, () =>
    new SiteService().create({ name: `Demo ${Date.now()}`, preset: "minimal" }),
  );

  assert.ok(site.storage_path);
  assert.ok(existsSync(site.storage_path!));
  assert.ok(existsSync(`${site.storage_path}/.git`));
  assert.ok(existsSync(`${site.storage_path}/worker.ts`));
  assert.match(String(site.git_url), /^(file:\/\/|https?:\/\/)/);

  const deploy = await runForTeam(membership.team_id as number, () =>
    new SiteService().deploy(site, "preview"),
  );
  assert.equal(deploy.status, "live");
  assert.match(String(deploy.logs), /(stub deploy|mode=cloudflare)/i);

  const refreshed = await runForTeam(membership.team_id as number, () => Site.find(site.id));
  assert.ok(
    refreshed?.preview_hostname_status === "skipped" ||
      refreshed?.preview_hostname_status === "ready",
  );

  await runForTeam(membership.team_id as number, () => new SiteService().softDelete(site));
  const deletedRow = await runForTeam(membership.team_id as number, () =>
    Site.withoutGlobalScopes().where("id", site.id).first(),
  );
  assert.ok(deletedRow?.deleted_at);

  const restored = await runForTeam(membership.team_id as number, async () => {
    const model = await Site.fromRow(deletedRow as Record<string, unknown>);
    return new SiteService().restore(model);
  });
  assert.equal(restored.status, "draft");
  assert.equal(restored.deleted_at, null);
});

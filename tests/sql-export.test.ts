import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { HttpKernel, testClient, db } from "@shaferllc/keel/core";
import { runForTeam } from "@shaferllc/keel/teams";

import { createApplication } from "../bootstrap/app.js";
import { SiteService } from "../app/Services/SiteService.js";
import { SiteProvisionerService } from "../app/Services/SiteProvisionerService.js";
import { TokenService } from "../app/Services/TokenService.js";

test("SQL dump exports local sqlite after migrate", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));

  const code = `sql-${crypto.randomUUID().slice(0, 8)}`;
  await db("invite_codes").insert({
    code,
    max_uses: 10,
    uses: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  const email = `sql+${crypto.randomUUID()}@example.com`;
  assert.equal(
    (
      await client.form("/register", {
        name: "Sql User",
        email,
        password: "correct horse battery",
        invite_code: code,
      })
    ).status,
    302,
  );

  const user = await db("users").where("email", email).first();
  const membership = await db("team_memberships").where("user_id", user!.id).first();
  assert.ok(membership);

  const { plaintext } = await new TokenService().create(user!.id as number, "sql-test");

  const site = await runForTeam(membership!.team_id as number, () =>
    new SiteService().create({ name: `Sql Site ${Date.now()}`, preset: "api" }),
  );

  assert.ok(site.storage_path);
  const provisioner = new SiteProvisionerService();
  const deps = provisioner.ensureDependencies(site.storage_path!);
  assert.ok(deps.ok, deps.output);
  const migrate = provisioner.run("npx", ["tsx", "bin/keel.ts", "migrate"], site.storage_path!);
  assert.ok(migrate.ok, migrate.output);
  assert.ok(existsSync(join(site.storage_path!, "database.sqlite")));

  const api = client.withHeaders({ authorization: `Bearer ${plaintext}` });
  const res = await api.get(`/api/v1/sites/${site.id}/export/sql?env=local`);
  assert.equal(res.status, 200);
  const sql = res.text();
  assert.match(sql, /BEGIN TRANSACTION/);
  assert.match(sql, /CREATE TABLE/i);
  assert.match(sql, /COMMIT/);
  assert.equal(res.header("content-type")?.includes("sql"), true);
});

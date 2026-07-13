import { test } from "node:test";
import assert from "node:assert/strict";

import { HttpKernel, testClient, db } from "@shaferllc/keel/core";

import { createApplication } from "../bootstrap/app.js";
import { TokenService } from "../app/Services/TokenService.js";
import { SiteService } from "../app/Services/SiteService.js";
import { runForTeam } from "@shaferllc/keel/teams";

test("Cloud API: token can list sites and get a site", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));

  const code = `api-${crypto.randomUUID().slice(0, 8)}`;
  await db("invite_codes").insert({
    code,
    max_uses: 10,
    uses: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  const email = `api+${crypto.randomUUID()}@example.com`;
  assert.equal(
    (
      await client.form("/register", {
        name: "Api User",
        email,
        password: "correct horse battery",
        invite_code: code,
      })
    ).status,
    302,
  );

  const user = await db("users").where("email", email).first();
  assert.ok(user);
  const membership = await db("team_memberships").where("user_id", user.id).first();
  assert.ok(membership);

  const { plaintext } = await new TokenService().create(user.id as number, "test");

  const site = await runForTeam(membership.team_id as number, () =>
    new SiteService().create({ name: `Api Site ${Date.now()}`, preset: "minimal" }),
  );

  const api = client.withHeaders({ authorization: `Bearer ${plaintext}` });

  const list = await api.get("/api/v1/sites");
  assert.equal(list.status, 200);
  const listed = list.json<{ sites: Array<{ id: number; storage_path?: string }> }>();
  assert.ok(listed.sites.some((s) => s.id === site.id));

  const one = await api.get(`/api/v1/sites/${site.id}`);
  assert.equal(one.status, 200);
  const body = one.json<{ site: { storage_path: string; slug: string } }>();
  assert.ok(body.site.storage_path);
  assert.ok(body.site.slug);

  const exported = await api.get(`/api/v1/sites/${site.id}/export`);
  assert.equal(exported.status, 200);
});

import { test } from "node:test";
import assert from "node:assert/strict";

import { HttpKernel, testClient, db } from "@shaferllc/keel/core";

import { createApplication } from "../bootstrap/app.js";
import { TokenService } from "../app/Services/TokenService.js";
import { SiteService } from "../app/Services/SiteService.js";
import { runForTeam } from "@shaferllc/keel/teams";

async function registerApiUser(client: Awaited<ReturnType<typeof testClient>>) {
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
  return {
    api: client.withHeaders({ authorization: `Bearer ${plaintext}` }),
    teamId: membership.team_id as number,
  };
}

test("Cloud API: token can list sites and get a site", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));
  const { api, teamId } = await registerApiUser(client);

  const site = await runForTeam(teamId, () =>
    new SiteService().create({ name: `Api Site ${Date.now()}`, preset: "minimal" }),
  );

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

  const me = await api.get("/api/v1/me");
  assert.equal(me.status, 200);
  assert.equal(me.json<{ team_id: number }>().team_id, teamId);

  const billing = await api.get("/api/v1/billing");
  assert.equal(billing.status, 200);
  assert.equal(billing.json<{ plan: string }>().plan, "free");
});

test("Cloud API: secrets, soft-delete/restore, and confirm gates", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));
  const { api, teamId } = await registerApiUser(client);

  const site = await runForTeam(teamId, () =>
    new SiteService().create({ name: `Secrets ${Date.now()}`, preset: "minimal" }),
  );

  assert.equal(
    (await api.put(`/api/v1/sites/${site.id}/secrets`, { key: "stripe-secret-key", value: "sk_test" })).status,
    200,
  );

  const keys = await api.get(`/api/v1/sites/${site.id}/secrets`);
  assert.equal(keys.status, 200);
  assert.deepEqual(keys.json<{ keys: string[] }>().keys, ["STRIPE_SECRET_KEY"]);

  assert.equal(
    (await api.delete(`/api/v1/sites/${site.id}/secrets?key=${encodeURIComponent("STRIPE_SECRET_KEY")}`)).status,
    200,
  );
  assert.deepEqual((await api.get(`/api/v1/sites/${site.id}/secrets`)).json<{ keys: string[] }>().keys, []);

  assert.equal((await api.post(`/api/v1/sites/${site.id}/delete`, {})).status, 422);
  assert.equal((await api.post(`/api/v1/sites/${site.id}/delete`, { confirm: true })).status, 200);
  assert.equal((await api.get(`/api/v1/sites/${site.id}`)).status, 404);

  const restored = await api.post(`/api/v1/sites/${site.id}/restore`, {});
  assert.equal(restored.status, 200);
  assert.equal((await api.get(`/api/v1/sites/${site.id}`)).status, 200);
});

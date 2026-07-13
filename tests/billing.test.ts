import { test } from "node:test";
import assert from "node:assert/strict";

import { HttpKernel, testClient, db } from "@shaferllc/keel/core";
import { runForTeam } from "@shaferllc/keel/teams";
import { billing, FakeGateway } from "@shaferllc/keel/billing";

import { createApplication } from "../bootstrap/app.js";
import { SiteService, SiteLimitError } from "../app/Services/SiteService.js";
import { Team } from "../app/Models/Team.js";
import { TeamPlanService } from "../app/Services/TeamPlanService.js";
import {
  CustomDomainService,
  CustomDomainError,
} from "../app/Services/CustomDomainService.js";
import { normalizeHostname, zoneCandidates } from "@shaferllc/keel/hosting";
import { Site } from "../app/Models/Site.js";

const PRICE = "price_test_pro";

async function registerTeam(client: ReturnType<typeof testClient>) {
  const code = `bill-${crypto.randomUUID().slice(0, 8)}`;
  await db("invite_codes").insert({
    code,
    max_uses: 10,
    uses: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  const email = `pro+${crypto.randomUUID()}@example.com`;
  const registered = await client.form("/register", {
    name: "Pro User",
    email,
    password: "correct horse battery",
    invite_code: code,
  });
  assert.equal(registered.status, 302);

  const user = await db("users").where("email", email).first();
  assert.ok(user);
  const membership = await db("team_memberships").where("user_id", user.id).first();
  assert.ok(membership);

  const authed = client.withCookies(registered.cookies());
  return { user, teamId: membership.team_id as number, email, client: authed };
}

async function markPro(teamId: number) {
  process.env.STRIPE_PRICE_PRO = PRICE;
  const now = new Date().toISOString();
  await db("subscriptions").insert({
    billable_id: teamId,
    billable_type: "Team",
    type: "default",
    gateway: "fake",
    provider_id: `sub_${crypto.randomUUID()}`,
    provider_status: "active",
    provider_price: JSON.stringify([PRICE]),
    quantity: 1,
    starts_at: now,
    created_at: now,
    updated_at: now,
  });

  const team = await Team.find(teamId);
  assert.ok(team);
  assert.equal(await new TeamPlanService().isPro(team), true);
}

test("normalizeHostname and zoneCandidates", () => {
  assert.equal(normalizeHostname("https://App.Example.com/path"), "app.example.com");
  assert.deepEqual(zoneCandidates("app.shop.example.com"), [
    "app.shop.example.com",
    "shop.example.com",
    "example.com",
  ]);
});

test("free tier blocks a second site; Pro unlocks another", async () => {
  process.env.CLOUD_SKIP_NPM_INSTALL = "true";
  process.env.STRIPE_PRICE_PRO = PRICE;

  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));
  const { teamId } = await registerTeam(client);

  await runForTeam(teamId, () =>
    new SiteService().create({ name: `First ${Date.now()}`, preset: "minimal" }),
  );

  await assert.rejects(
    () =>
      runForTeam(teamId, () =>
        new SiteService().create({ name: `Second ${Date.now()}`, preset: "minimal" }),
      ),
    (err: unknown) => err instanceof SiteLimitError,
  );

  await runForTeam(teamId, () => markPro(teamId));

  const second = await runForTeam(teamId, () =>
    new SiteService().create({ name: `Second ${Date.now()}`, preset: "minimal" }),
  );
  assert.ok(second.id);
});

test("custom domain requires Pro", async () => {
  process.env.CLOUD_SKIP_NPM_INSTALL = "true";
  process.env.STRIPE_PRICE_PRO = PRICE;

  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));
  const { teamId } = await registerTeam(client);

  const site = await runForTeam(teamId, () =>
    new SiteService().create({ name: `Domain ${Date.now()}`, preset: "minimal" }),
  );

  await assert.rejects(
    () => runForTeam(teamId, () => new CustomDomainService().setHostname(site, "app.example.com")),
    (err: unknown) => err instanceof CustomDomainError,
  );

  await runForTeam(teamId, () => markPro(teamId));

  await runForTeam(teamId, () => new CustomDomainService().setHostname(site, "app.example.com"));
  const fresh = await runForTeam(teamId, () => Site.find(site.id));
  assert.equal(fresh?.custom_hostname, "app.example.com");
  assert.equal(fresh?.custom_hostname_status, "pending");

  const attach = await runForTeam(teamId, () => new CustomDomainService().verifyAndAttach(fresh!));
  assert.equal(attach.status, "pending");
  assert.match(attach.log, /Cloudflare is not configured|zone not found|No Cloudflare/i);
});

test("billing page renders for authenticated owner", async () => {
  process.env.STRIPE_PRICE_PRO = PRICE;
  const app = await createApplication();
  const base = testClient(app.make(HttpKernel));
  const { client } = await registerTeam(base);

  const res = await client.get("/billing");
  assert.equal(res.status, 200);
  assert.match(res.text(), /Billing/);
  assert.match(res.text(), /Free|Pro/);
});

test("checkout redirects to fake gateway when registered", async () => {
  process.env.STRIPE_PRICE_PRO = PRICE;
  const app = await createApplication();
  const base = testClient(app.make(HttpKernel));
  const { teamId, client } = await registerTeam(base);

  const fake = new FakeGateway();
  billing().register("fake", () => fake);

  await runForTeam(teamId, async () => {
    const team = await Team.find(teamId);
    assert.ok(team);
    team.billing_gateway = "fake";
    await team.save();
  });

  const res = await client.form("/billing/checkout", {});
  assert.equal(res.status, 302);
  const location = res.header("location") ?? "";
  assert.match(location, /fake\.checkout/);
});

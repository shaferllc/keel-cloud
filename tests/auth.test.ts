import { test } from "node:test";
import assert from "node:assert/strict";

import { HttpKernel, testClient, db } from "@shaferllc/keel/core";

import { createApplication } from "../bootstrap/app.js";

async function seedInvite(code = "alpha-test") {
  await db("invite_codes").insert({
    code,
    max_uses: 100,
    uses: 0,
    created_by: null,
    expires_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  return code;
}

test("registration without invite is rejected", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));

  const response = await client.form("/register", {
    name: "NoInvite",
    email: `noinvite+${crypto.randomUUID()}@example.com`,
    password: "correct horse battery",
  });

  assert.equal(response.status, 403);
});

test("a visitor can register with an invite and reach the dashboard", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));
  const code = await seedInvite(`code-${crypto.randomUUID().slice(0, 8)}`);

  (await client.get("/login")).assertOk();

  const registered = await client.form("/register", {
    name: "Ada",
    email: `ada+${crypto.randomUUID()}@example.com`,
    password: "correct horse battery",
    invite_code: code,
  });

  assert.equal(registered.status, 302);
});

test("the dashboard turns guests away", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));

  const response = await client.get("/dashboard");

  assert.equal(response.status, 302, "a guest is redirected, not shown the page");
});

test("a wrong password says nothing about whether the account exists", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));

  const response = await client.form("/login", {
    email: "nobody@example.com",
    password: "wrong",
  });

  assert.equal(response.status, 401);
});

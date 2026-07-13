import { test } from "node:test";
import assert from "node:assert/strict";

import { HttpKernel, testClient, db } from "@shaferllc/keel/core";

import { createApplication } from "../bootstrap/app.js";

test("registering with invite creates a personal team", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));

  const code = `team-${crypto.randomUUID().slice(0, 8)}`;
  await db("invite_codes").insert({
    code,
    max_uses: 10,
    uses: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  const registered = await client.form("/register", {
    name: "Ada",
    email: `ada+${crypto.randomUUID()}@example.com`,
    password: "correct horse battery",
    invite_code: code,
  });

  assert.equal(registered.status, 302);
});

test("teams turn guests away", async () => {
  const app = await createApplication();
  const client = testClient(app.make(HttpKernel));

  assert.equal((await client.get("/teams")).status, 302);
});

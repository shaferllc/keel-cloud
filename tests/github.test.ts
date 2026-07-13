import { test } from "node:test";
import assert from "node:assert/strict";

import { GitHubService } from "../app/Services/GitHubService.js";

test("GitHubService pushUrl embeds x-access-token", () => {
  process.env.GITHUB_TOKEN = "ghp_secret";
  process.env.GITHUB_ORG = "keel-js";

  const svc = new GitHubService();
  assert.equal(svc.configured(), true);
  const push = svc.pushUrl("https://github.com/keel-js/demo.git");
  assert.match(push, /^https:\/\/x-access-token:ghp_secret@github\.com\/keel-js\/demo\.git$/);
  assert.equal(svc.publicCloneUrl(push), "https://github.com/keel-js/demo.git");

  delete process.env.GITHUB_TOKEN;
  delete process.env.GITHUB_ORG;
});

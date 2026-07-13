import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";

import { config } from "@shaferllc/keel/core";

import type { Preset } from "../../config/cloud.js";

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

function resolveTemplateRoot(preset: Preset): string {
  // createRequire needs a real module URL — unavailable in the Workers bundle.
  // Site scaffolding is a Node control-plane job; the edge app only serves the UI/API.
  const base =
    typeof import.meta.url === "string" && import.meta.url.length > 0
      ? import.meta.url
      : `file://${process.cwd()}/`;
  const require = createRequire(base);
  const keelPkg = require.resolve("@shaferllc/keel/package.json");
  const root = join(dirname(keelPkg), "templates", preset);
  if (!existsSync(root)) {
    throw new Error(`Keel template "${preset}" not found at ${root}`);
  }
  return root;
}

export function siteStorageDir(slug: string): string {
  const base = String(config("cloud.sitesStorage", "storage/sites"));
  return resolve(process.cwd(), base, slug);
}

export function generateAppKey(): string {
  return randomBytes(32).toString("base64");
}

function run(cmd: string, args: string[], cwd: string, env?: NodeJS.ProcessEnv): { ok: boolean; output: string } {
  const result = spawnSync(cmd, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
  return { ok: result.status === 0, output };
}

/**
 * Materialize a Keel preset on disk and init git.
 * When GITHUB_TOKEN + GITHUB_ORG are set, creates a private org repo and pushes;
 * otherwise file:// under storage/sites.
 */
export class SiteProvisionerService {
  async provision(input: {
    slug: string;
    preset: Preset;
    keelVersion: string;
    previewHostname: string;
  }): Promise<{
    storagePath: string;
    gitUrl: string;
    commitSha: string;
    logs: string;
    gitFullName: string | null;
    gitHtmlUrl: string | null;
  }> {
    const logs: string[] = [];
    const dest = siteStorageDir(input.slug);

    if (existsSync(dest)) {
      throw new Error(`Storage path already exists: ${dest}`);
    }

    mkdirSync(dirname(dest), { recursive: true });
    const source = resolveTemplateRoot(input.preset);
    cpSync(source, dest, { recursive: true });
    logs.push(`Copied ${input.preset} → ${dest}`);

    const packageSpec = String(config("cloud.keelPackageSpec", "file:../../../../keel"));
    for (const file of walk(dest)) {
      if (file.includes("node_modules")) continue;
      const text = readFileSync(file, "utf8");
      if (!text.includes("__APP_NAME__") && !text.includes("__KEEL_VERSION__")) continue;
      writeFileSync(
        file,
        text.split("__APP_NAME__").join(input.slug).split("__KEEL_VERSION__").join(packageSpec),
      );
    }
    logs.push(`Substituted placeholders (keel=${packageSpec})`);

    const envExample = join(dest, ".env.example");
    const envPath = join(dest, ".env");
    if (existsSync(envExample)) {
      let envText = readFileSync(envExample, "utf8");
      envText = envText.replace(/^APP_NAME=.*/m, `APP_NAME="${input.slug}"`);
      envText = envText.replace(/^APP_URL=.*/m, `APP_URL=https://${input.previewHostname}`);
      envText = envText.replace(/^APP_KEY=.*/m, `APP_KEY=${generateAppKey()}`);
      writeFileSync(envPath, envText);
      logs.push("Wrote .env");
    }

    const skipNpm = Boolean(config("cloud.skipNpmInstall", false));
    if (!skipNpm) {
      const install = run("npm", ["install"], dest);
      logs.push(install.ok ? "npm install ok" : `npm install failed:\n${install.output}`);
      if (!install.ok) throw new Error(`npm install failed for ${input.slug}: ${install.output}`);
    } else {
      logs.push("Skipped npm install (CLOUD_SKIP_NPM_INSTALL)");
    }

    const gitInit = run("git", ["init", "-b", "main"], dest);
    if (!gitInit.ok) {
      // Older git without -b
      const legacy = run("git", ["init"], dest);
      if (!legacy.ok) throw new Error(`git init failed: ${legacy.output}`);
      run("git", ["checkout", "-b", "main"], dest);
    }
    run("git", ["config", "user.email", "cloud@keeljs.cloud"], dest);
    run("git", ["config", "user.name", "Keel Cloud"], dest);
    run("git", ["add", "-A"], dest);
    const commit = run("git", ["commit", "-m", `Initial ${input.preset} site`], dest);
    if (!commit.ok) throw new Error(`git commit failed: ${commit.output}`);

    const sha = run("git", ["rev-parse", "HEAD"], dest);
    logs.push(`git commit ${sha.output}`);

    let gitUrl = `file://${dest}/.git`;
    let gitFullName: string | null = null;
    let gitHtmlUrl: string | null = null;

    const { GitHubService, githubConfigured } = await import("./GitHubService.js");
    if (githubConfigured()) {
      const github = new GitHubService();
      const repo = await github.createRepo(input.slug, `Keel Cloud site · ${input.preset}`);
      gitFullName = repo.fullName;
      gitHtmlUrl = repo.htmlUrl;
      gitUrl = github.publicCloneUrl(repo.cloneUrl);
      const pushUrl = github.pushUrl(repo.cloneUrl);
      run("git", ["remote", "remove", "origin"], dest);
      const addRemote = run("git", ["remote", "add", "origin", pushUrl], dest);
      if (!addRemote.ok) throw new Error(`git remote add failed: ${addRemote.output}`);
      const push = run("git", ["push", "-u", "origin", "HEAD:main"], dest);
      if (!push.ok) throw new Error(`git push to GitHub failed: ${push.output}`);
      run("git", ["remote", "set-url", "origin", gitUrl], dest);
      logs.push(`GitHub ${repo.fullName} → ${gitUrl}`);
    } else {
      logs.push("GitHub not configured — local file:// git only");
    }

    return {
      storagePath: dest,
      gitUrl,
      commitSha: sha.ok ? sha.output : "unknown",
      logs: logs.join("\n"),
      gitFullName,
      gitHtmlUrl,
    };
  }

  ensureDependencies(storagePath: string): { ok: boolean; output: string } {
    if (existsSync(join(storagePath, "node_modules"))) {
      return { ok: true, output: "node_modules present" };
    }
    return run("npm", ["install"], storagePath);
  }

  headSha(storagePath: string): string | null {
    const sha = run("git", ["rev-parse", "HEAD"], storagePath);
    return sha.ok ? sha.output : null;
  }

  run(cmd: string, args: string[], cwd: string, env?: NodeJS.ProcessEnv) {
    return run(cmd, args, cwd, env);
  }
}

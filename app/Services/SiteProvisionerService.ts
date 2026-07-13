import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";

import { config } from "@shaferllc/keel/core";

import type { Preset } from "../../config/cloud.js";

const require = createRequire(import.meta.url);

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
 * Materialize a Keel preset on disk and init a local git repo.
 * Forgejo comes later — this is the alpha source of truth under storage/sites.
 */
export class SiteProvisionerService {
  async provision(input: {
    slug: string;
    preset: Preset;
    keelVersion: string;
    previewHostname: string;
  }): Promise<{ storagePath: string; gitUrl: string; commitSha: string; logs: string }> {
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

    const gitInit = run("git", ["init"], dest);
    if (!gitInit.ok) throw new Error(`git init failed: ${gitInit.output}`);
    run("git", ["config", "user.email", "cloud@keeljs.cloud"], dest);
    run("git", ["config", "user.name", "Keel Cloud"], dest);
    run("git", ["add", "-A"], dest);
    const commit = run("git", ["commit", "-m", `Initial ${input.preset} site`], dest);
    if (!commit.ok) throw new Error(`git commit failed: ${commit.output}`);

    const sha = run("git", ["rev-parse", "HEAD"], dest);
    logs.push(`git commit ${sha.output}`);

    return {
      storagePath: dest,
      gitUrl: `file://${dest}/.git`,
      commitSha: sha.ok ? sha.output : "unknown",
      logs: logs.join("\n"),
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

import { config } from "@shaferllc/keel/core";

export type GitHubRepo = {
  cloneUrl: string;
  htmlUrl: string;
  fullName: string;
};

function githubConfig(): {
  token: string;
  org: string;
  apiUrl: string;
  private: boolean;
} | null {
  let token = "";
  let org = "";
  let apiUrl = "https://api.github.com";
  let privRaw = process.env.GITHUB_REPO_PRIVATE ?? "true";
  try {
    token = String(config("cloud.githubToken", "")).trim();
    org = String(config("cloud.githubOrg", "")).trim();
    apiUrl = String(config("cloud.githubApiUrl", apiUrl)).trim().replace(/\/$/, "");
    privRaw = String(config("cloud.githubRepoPrivate", privRaw));
  } catch {
    /* config unavailable outside app boot */
  }
  token = (token || process.env.GITHUB_TOKEN || "").trim();
  org = (org || process.env.GITHUB_ORG || "").trim();
  apiUrl = (apiUrl || process.env.GITHUB_API_URL || "https://api.github.com").trim().replace(/\/$/, "");
  if (!token || !org) return null;
  const priv = ["1", "true", "yes"].includes(String(privRaw).toLowerCase());
  return { token, org, apiUrl, private: priv };
}

export function githubConfigured(): boolean {
  return githubConfig() !== null;
}

/**
 * Create private repos under a GitHub org for Keel Cloud sites.
 * Token: classic PAT (`repo` + org repo create) or fine-grained with Contents/Administration on the org.
 */
export class GitHubService {
  configured(): boolean {
    return githubConfigured();
  }

  async createRepo(slug: string, description: string): Promise<GitHubRepo> {
    const cfg = githubConfig();
    if (!cfg) throw new Error("GitHub is not configured (GITHUB_TOKEN / GITHUB_ORG).");

    const name = slug.slice(0, 100);
    const res = await fetch(`${cfg.apiUrl}/orgs/${encodeURIComponent(cfg.org)}/repos`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${cfg.token}`,
        accept: "application/vnd.github+json",
        "content-type": "application/json",
        "x-github-api-version": "2022-11-28",
      },
      body: JSON.stringify({
        name,
        description: description.slice(0, 350),
        private: cfg.private,
        auto_init: false,
        has_issues: false,
        has_projects: false,
        has_wiki: false,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`GitHub create org repo failed (${res.status}): ${text}`);
    }

    return this.mapRepo(await res.json());
  }

  /** Authenticated HTTPS URL for server-side push (token never shown in UI). */
  pushUrl(cloneUrl: string): string {
    const cfg = githubConfig();
    if (!cfg) return cloneUrl;
    try {
      const u = new URL(cloneUrl);
      u.username = "x-access-token";
      u.password = cfg.token;
      return u.toString();
    } catch {
      return cloneUrl;
    }
  }

  publicCloneUrl(cloneUrl: string): string {
    try {
      const u = new URL(cloneUrl);
      u.username = "";
      u.password = "";
      return u.href;
    } catch {
      return cloneUrl;
    }
  }

  async deleteRepoBestEffort(fullName: string): Promise<void> {
    const cfg = githubConfig();
    if (!cfg || !fullName.includes("/")) return;
    const [owner, repo] = fullName.split("/", 2);
    try {
      await fetch(
        `${cfg.apiUrl}/repos/${encodeURIComponent(owner!)}/${encodeURIComponent(repo!)}`,
        {
          method: "DELETE",
          headers: {
            authorization: `Bearer ${cfg.token}`,
            accept: "application/vnd.github+json",
            "x-github-api-version": "2022-11-28",
          },
        },
      );
    } catch {
      /* best-effort */
    }
  }

  private mapRepo(body: unknown): GitHubRepo {
    const row = body as {
      clone_url?: string;
      html_url?: string;
      full_name?: string;
    };
    if (!row.clone_url || !row.full_name) {
      throw new Error("GitHub response missing clone_url / full_name");
    }
    return {
      cloneUrl: row.clone_url,
      htmlUrl: row.html_url ?? row.clone_url,
      fullName: row.full_name,
    };
  }
}

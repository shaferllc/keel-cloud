import { existsSync } from "node:fs";
import { join } from "node:path";

import { createClient } from "@libsql/client";
import { libsqlConnection } from "@shaferllc/keel/db/libsql";
import { d1HttpConnection } from "@shaferllc/keel/db/d1-http";
import { dumpConnection } from "@shaferllc/keel/hosting";

import type { Site } from "../Models/Site.js";
import { cloudCredentials, cloudflareConfigured } from "./cloudflare.js";

export type DumpEnvironment = "local" | "preview" | "production";

export type SqlDumpResult = {
  environment: DumpEnvironment;
  filename: string;
  sql: string;
  source: "local-sqlite" | "d1" | "empty";
};

export class SqlDumpService {
  async dump(site: Site, environment: DumpEnvironment): Promise<SqlDumpResult> {
    const filename = `${site.slug}-${environment}.sql`;

    if (environment === "local") {
      return this.dumpLocal(site, filename);
    }

    const d1Id =
      environment === "preview" ? site.preview_d1_database_id : site.prod_d1_database_id;

    if (d1Id && cloudflareConfigured()) {
      const creds = cloudCredentials();
      const conn = d1HttpConnection({
        accountId: creds.accountId,
        databaseId: d1Id,
        apiToken: creds.apiToken,
      });
      const sql = await dumpConnection(
        conn,
        `Keel Cloud site ${site.slug} (${environment} D1 ${d1Id})`,
        { generatedBy: "Keel Cloud" },
      );
      return { environment, filename, sql, source: "d1" };
    }

    if (environment === "preview" || environment === "production") {
      const local = await this.dumpLocal(site, filename);
      if (local.source !== "empty") {
        local.sql =
          `-- NOTE: No remote ${environment} D1 id (or CF creds). Dumping local sqlite instead.\n` +
          local.sql;
        return { ...local, environment };
      }
    }

    return {
      environment,
      filename,
      source: "empty",
      sql: [
        `-- Keel Cloud site ${site.slug} (${environment})`,
        `-- No database available to dump.`,
        `-- For D1 presets, deploy preview/publish with CLOUDFLARE_* configured, then export again.`,
        `-- For local data, run migrations in storage_path then export env=local.`,
        "",
      ].join("\n"),
    };
  }

  private async dumpLocal(site: Site, filename: string): Promise<SqlDumpResult> {
    const storagePath = site.storage_path;
    if (!storagePath) {
      return {
        environment: "local",
        filename,
        source: "empty",
        sql: `-- No storage_path for site ${site.slug}\n`,
      };
    }

    const dbFile = join(storagePath, "database.sqlite");
    if (!existsSync(dbFile)) {
      return {
        environment: "local",
        filename,
        source: "empty",
        sql: [
          `-- Local sqlite not found at ${dbFile}`,
          `-- From the site directory: npm run migrate`,
          "",
        ].join("\n"),
      };
    }

    const client = createClient({ url: `file:${dbFile}` });
    try {
      const conn = libsqlConnection(client);
      const sql = await dumpConnection(conn, `Keel Cloud site ${site.slug} (local ${dbFile})`, {
        generatedBy: "Keel Cloud",
      });
      return { environment: "local", filename, sql, source: "local-sqlite" };
    } finally {
      try {
        client.close();
      } catch {
        /* ignore */
      }
    }
  }
}

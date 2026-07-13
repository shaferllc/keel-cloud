import { TenantModel } from "@shaferllc/keel/teams";

import type { Preset } from "../../config/cloud.js";

export type SiteStatus = "draft" | "preview" | "live" | "suspended" | "deleted";

/**
 * A hosted Keel site belonging to a team.
 *
 * Isolation (Worker + D1 per preview/prod) is provisioned outside this row;
 * this model is the control-plane record.
 */
export class Site extends TenantModel {
  static override table = "sites";
  static override fillable = [
    "name",
    "slug",
    "preset",
    "keel_version",
    "status",
    "git_url",
    "storage_path",
    "preview_hostname",
    "prod_hostname",
    "preview_worker",
    "prod_worker",
    "preview_d1_database_id",
    "prod_d1_database_id",
    "preview_worker_domain_id",
    "prod_worker_domain_id",
    "preview_hostname_status",
    "prod_hostname_status",
    "custom_hostname",
    "custom_hostname_status",
    "custom_worker_domain_id",
    "git_full_name",
    "git_html_url",
    "deleted_at",
  ];
  static override timestamps = true;

  declare id: number;
  declare name: string;
  declare slug: string;
  declare preset: Preset;
  declare keel_version: string;
  declare status: SiteStatus;
  declare team_id: number;
  declare git_url: string | null;
  declare storage_path: string | null;
  declare preview_hostname: string | null;
  declare prod_hostname: string | null;
  declare preview_worker: string | null;
  declare prod_worker: string | null;
  declare preview_d1_database_id: string | null;
  declare prod_d1_database_id: string | null;
  declare preview_worker_domain_id: string | null;
  declare prod_worker_domain_id: string | null;
  declare preview_hostname_status: string | null;
  declare prod_hostname_status: string | null;
  declare custom_hostname: string | null;
  declare custom_hostname_status: string | null;
  declare custom_worker_domain_id: string | null;
  declare git_full_name: string | null;
  declare git_html_url: string | null;
  declare deleted_at: string | null;

  /** Hydrate a row from `withoutGlobalScopes()` (returns a Model, not a plain Row). */
  static async fromRow(row: Record<string, unknown>): Promise<Site> {
    return this.hydrate(row);
  }
}

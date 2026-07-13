import { Model } from "@shaferllc/keel/core";

export type DeployEnvironment = "preview" | "production";
export type DeployStatus = "queued" | "building" | "live" | "failed";

export class SiteDeploy extends Model {
  static override table = "site_deploys";
  static override fillable = ["site_id", "environment", "status", "commit_sha", "logs", "error"];
  static override timestamps = true;

  declare id: number;
  declare site_id: number;
  declare environment: DeployEnvironment;
  declare status: DeployStatus;
  declare commit_sha: string | null;
  declare logs: string | null;
  declare error: string | null;
  declare created_at: string | null;
  declare updated_at: string | null;
}

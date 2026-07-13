import { Model } from "@shaferllc/keel/core";

export class AbuseReport extends Model {
  static override table = "abuse_reports";
  static override fillable = ["user_id", "site_id", "email", "url", "details", "status"];
  static override timestamps = true;

  declare id: number;
  declare user_id: number | null;
  declare site_id: number | null;
  declare email: string | null;
  declare url: string | null;
  declare details: string;
  declare status: string;
}

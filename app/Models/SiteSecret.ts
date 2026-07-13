import { Model } from "@shaferllc/keel/core";

export class SiteSecret extends Model {
  static override table = "site_secrets";
  static override fillable = ["site_id", "key", "value_encrypted"];
  static override hidden = ["value_encrypted"];
  static override timestamps = true;

  declare id: number;
  declare site_id: number;
  declare key: string;
  declare value_encrypted: string;
}

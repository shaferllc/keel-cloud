import { Team as BaseTeam } from "@shaferllc/keel/teams";
import { Billable } from "@shaferllc/keel/billing";

import { User } from "./User.js";

/** Ephemeral owner email for Stripe customer create — never persisted. */
const billingEmails = new WeakMap<object, string>();

/**
 * Billable team — Stripe customer for Keel Cloud Pro.
 * Keel's `createTeam` still writes via the base model; we load rows here.
 */
export class Team extends Billable(BaseTeam) {
  static override fillable = [
    "name",
    "slug",
    "owner_id",
    "billing_gateway",
    "billing_customer_id",
    "pm_type",
    "pm_last_four",
    "trial_ends_at",
  ];

  override billingName(): string | undefined {
    return this.name;
  }

  override billingEmail(): string | undefined {
    return billingEmails.get(this);
  }

  async resolveBillingEmail(): Promise<string | undefined> {
    const owner = await User.find(this.owner_id);
    const email = owner?.email;
    if (email) billingEmails.set(this, email);
    return email;
  }

  /** Ensure Stripe customer gets the owner email. */
  override async createAsCustomer(): Promise<string> {
    await this.resolveBillingEmail();
    return super.createAsCustomer();
  }
}

import type { Migration } from "@shaferllc/keel/core";

/**
 * Registered by AppServiceProvider, not discovered in database/migrations: Keel
 * runs those before package migrations, and `teams` comes from a package.
 *
 * Billing columns on teams (the billable). The billing package migration
 * still adds the same columns to `users` unused; subscriptions live in
 * the shared tables with billable_type = "Team".
 */
const migration: Migration = {
  name: "0006_billing_teams",

  async up(schema) {
    for (const col of [
      "billing_gateway VARCHAR(32)",
      "billing_customer_id VARCHAR(255)",
      "pm_type VARCHAR(32)",
      "pm_last_four VARCHAR(8)",
      "trial_ends_at TIMESTAMP",
    ]) {
      await schema.raw(`ALTER TABLE teams ADD COLUMN ${col}`);
    }
  },

  async down(schema) {
    for (const col of [
      "billing_gateway",
      "billing_customer_id",
      "pm_type",
      "pm_last_four",
      "trial_ends_at",
    ]) {
      await schema.raw(`ALTER TABLE teams DROP COLUMN ${col}`).catch(() => {});
    }
  },
};

export default migration;

import type { Migration } from "@shaferllc/keel/core";

const migration: Migration = {
  name: "0005_site_hostname_columns",

  async up(schema) {
    await schema.raw("ALTER TABLE sites ADD COLUMN preview_worker_domain_id VARCHAR(255)");
    await schema.raw("ALTER TABLE sites ADD COLUMN prod_worker_domain_id VARCHAR(255)");
    await schema.raw("ALTER TABLE sites ADD COLUMN preview_hostname_status VARCHAR(32)");
    await schema.raw("ALTER TABLE sites ADD COLUMN prod_hostname_status VARCHAR(32)");
  },

  async down(schema) {
    for (const col of [
      "preview_worker_domain_id",
      "prod_worker_domain_id",
      "preview_hostname_status",
      "prod_hostname_status",
    ]) {
      await schema.raw(`ALTER TABLE sites DROP COLUMN ${col}`).catch(() => {});
    }
  },
};

export default migration;

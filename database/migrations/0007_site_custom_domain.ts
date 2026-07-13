import type { Migration } from "@shaferllc/keel/core";

const migration: Migration = {
  name: "0007_site_custom_domain",

  async up(schema) {
    await schema.raw("ALTER TABLE sites ADD COLUMN custom_hostname VARCHAR(255)");
    await schema.raw("ALTER TABLE sites ADD COLUMN custom_hostname_status VARCHAR(32)");
    await schema.raw("ALTER TABLE sites ADD COLUMN custom_worker_domain_id VARCHAR(255)");
  },

  async down(schema) {
    for (const col of ["custom_hostname", "custom_hostname_status", "custom_worker_domain_id"]) {
      await schema.raw(`ALTER TABLE sites DROP COLUMN ${col}`).catch(() => {});
    }
  },
};

export default migration;

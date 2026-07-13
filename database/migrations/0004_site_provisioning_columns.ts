import type { Migration } from "@shaferllc/keel/core";

const migration: Migration = {
  name: "0004_site_provisioning_columns",

  async up(schema) {
    await schema.raw("ALTER TABLE sites ADD COLUMN storage_path VARCHAR(255)");
    await schema.raw("ALTER TABLE sites ADD COLUMN preview_d1_database_id VARCHAR(255)");
    await schema.raw("ALTER TABLE sites ADD COLUMN prod_d1_database_id VARCHAR(255)");
  },

  async down(schema) {
    for (const col of ["storage_path", "preview_d1_database_id", "prod_d1_database_id"]) {
      await schema.raw(`ALTER TABLE sites DROP COLUMN ${col}`).catch(() => {});
    }
  },
};

export default migration;

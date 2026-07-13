import type { Migration } from "@shaferllc/keel/core";

const migration: Migration = {
  name: "0010_rename_forgejo_to_git_remote",

  async up(schema) {
    await schema
      .raw("ALTER TABLE sites RENAME COLUMN forgejo_full_name TO git_full_name")
      .catch(() => {});
    await schema
      .raw("ALTER TABLE sites RENAME COLUMN forgejo_html_url TO git_html_url")
      .catch(() => {});
    // Fresh DBs that never had forgejo_* — ensure columns exist under new names
    await schema.raw("ALTER TABLE sites ADD COLUMN git_full_name VARCHAR(255)").catch(() => {});
    await schema.raw("ALTER TABLE sites ADD COLUMN git_html_url VARCHAR(512)").catch(() => {});
  },

  async down(schema) {
    await schema
      .raw("ALTER TABLE sites RENAME COLUMN git_full_name TO forgejo_full_name")
      .catch(() => {});
    await schema
      .raw("ALTER TABLE sites RENAME COLUMN git_html_url TO forgejo_html_url")
      .catch(() => {});
  },
};

export default migration;

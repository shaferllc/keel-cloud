import type { Migration } from "@shaferllc/keel/core";

const migration: Migration = {
  name: "0003_create_cloud_tables",

  async up(schema) {
    await schema.raw("DROP TABLE IF EXISTS projects");

    await schema.createTable("sites", (t) => {
      t.id();
      t.integer("team_id");
      t.string("name");
      t.string("slug").unique();
      t.string("preset", 32);
      t.string("keel_version", 32);
      t.string("status", 32).default("draft");
      t.string("git_url").nullable();
      t.string("preview_hostname").nullable();
      t.string("prod_hostname").nullable();
      t.string("preview_worker").nullable();
      t.string("prod_worker").nullable();
      t.timestamp("deleted_at").nullable();
      t.timestamps();
      t.index("team_id");
    });

    await schema.createTable("site_secrets", (t) => {
      t.id();
      t.integer("site_id");
      t.string("key");
      t.text("value_encrypted");
      t.timestamps();
      t.uniqueIndex(["site_id", "key"]);
    });

    await schema.createTable("site_deploys", (t) => {
      t.id();
      t.integer("site_id");
      t.string("environment", 32);
      t.string("status", 32);
      t.string("commit_sha").nullable();
      t.text("logs").nullable();
      t.text("error").nullable();
      t.timestamps();
      t.index("site_id");
    });

    await schema.createTable("invite_codes", (t) => {
      t.id();
      t.string("code").unique();
      t.integer("max_uses").default(1);
      t.integer("uses").default(0);
      t.integer("created_by").nullable();
      t.timestamp("expires_at").nullable();
      t.timestamps();
    });

    await schema.createTable("email_allowlist", (t) => {
      t.id();
      t.string("email").unique();
      t.integer("created_by").nullable();
      t.timestamps();
    });

    await schema.createTable("api_tokens", (t) => {
      t.id();
      t.integer("user_id");
      t.string("name");
      t.string("token_hash").unique();
      t.string("token_prefix", 16);
      t.timestamp("last_used_at").nullable();
      t.timestamps();
      t.index("user_id");
    });

    await schema.raw("ALTER TABLE users ADD COLUMN is_superuser INTEGER DEFAULT 0");
  },

  async down(schema) {
    await schema.dropTable("api_tokens");
    await schema.dropTable("email_allowlist");
    await schema.dropTable("invite_codes");
    await schema.dropTable("site_deploys");
    await schema.dropTable("site_secrets");
    await schema.dropTable("sites");
    await schema.raw("ALTER TABLE users DROP COLUMN is_superuser").catch(() => {});

    await schema.createTable("projects", (t) => {
      t.id();
      t.integer("team_id");
      t.string("name");
      t.timestamps();
    });
  },
};

export default migration;

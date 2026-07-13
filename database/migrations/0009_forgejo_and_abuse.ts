import type { Migration } from "@shaferllc/keel/core";

const migration: Migration = {
  name: "0009_forgejo_and_abuse",

  async up(schema) {
    for (const col of ["forgejo_full_name VARCHAR(255)", "forgejo_html_url VARCHAR(512)"]) {
      const name = col.split(" ")[0]!;
      await schema.raw(`ALTER TABLE sites ADD COLUMN ${col}`).catch(() => {
        /* column may already exist from a partial migrate */
      });
      void name;
    }

    await schema.createTable("abuse_reports", (t) => {
      t.id();
      t.integer("user_id").nullable();
      t.integer("site_id").nullable();
      t.string("email").nullable();
      t.string("url").nullable();
      t.text("details");
      t.string("status").default("open");
      t.timestamps();
    }).catch(async () => {
      /* table may already exist */
    });
  },

  async down(schema) {
    await schema.dropTable("abuse_reports");
    for (const col of ["forgejo_full_name", "forgejo_html_url"]) {
      await schema.raw(`ALTER TABLE sites DROP COLUMN ${col}`).catch(() => {});
    }
  },
};

export default migration;

-- Bootstrap package tables that must exist before 0006_billing_teams.
-- Fresh installs should reorder migrations; this unblocks the remote D1.

CREATE TABLE IF NOT EXISTS teams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  owner_id INTEGER,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS team_memberships (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  role VARCHAR(32) DEFAULT 'member',
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS team_invitations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(32) DEFAULT 'member',
  token VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS team_memberships_unique ON team_memberships (team_id, user_id);
CREATE INDEX IF NOT EXISTS team_invitations_email ON team_invitations (email);

CREATE TABLE IF NOT EXISTS subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  billable_id INTEGER NOT NULL,
  billable_type VARCHAR(255) DEFAULT 'User',
  type VARCHAR(64) DEFAULT 'default',
  gateway VARCHAR(32) NOT NULL,
  provider_id VARCHAR(255) NOT NULL UNIQUE,
  provider_status VARCHAR(64) NOT NULL,
  provider_price TEXT,
  quantity INTEGER,
  trial_ends_at TIMESTAMP,
  starts_at TIMESTAMP,
  ends_at TIMESTAMP,
  paused_at TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subscription_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subscription_id INTEGER NOT NULL,
  provider_id VARCHAR(255) NOT NULL UNIQUE,
  provider_product VARCHAR(255) NOT NULL,
  provider_price VARCHAR(255) NOT NULL,
  quantity INTEGER,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_billable ON subscriptions (billable_id, billable_type);
CREATE INDEX IF NOT EXISTS idx_subscription_items_subscription ON subscription_items (subscription_id);

INSERT OR IGNORE INTO migrations (name, batch) VALUES ('teams_00_create_teams', 2);
INSERT OR IGNORE INTO migrations (name, batch) VALUES ('accounts_00_add_account_columns', 2);
INSERT OR IGNORE INTO migrations (name, batch) VALUES ('billing_00_create_subscriptions', 2);
INSERT OR IGNORE INTO migrations (name, batch) VALUES ('gates_00_invite_allowlist', 2);

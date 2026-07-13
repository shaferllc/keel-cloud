import type { Migration } from "@shaferllc/keel/core";
import { tokensMigration } from "@shaferllc/keel/core";

/** Personal access tokens (Keel core) — replaces legacy api_tokens for MCP/API auth. */
const migration: Migration = tokensMigration("personal_access_tokens");

export default migration;

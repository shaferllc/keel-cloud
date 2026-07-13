import { SiteSecret } from "../Models/SiteSecret.js";
import {
  decryptSecretValue,
  encryptSecretValue,
  normalizeSecretKey,
  resolveSecretRows,
} from "@shaferllc/keel/hosting";

const PURPOSE = "site-secret";

export class SecretService {
  async listKeys(siteId: number): Promise<string[]> {
    const rows = await SiteSecret.newQuery().where("site_id", siteId).get();
    return rows.map((r) => r.key);
  }

  async upsert(siteId: number, key: string, value: string): Promise<void> {
    const normalized = normalizeSecretKey(key);
    if (!normalized) throw new Error("Secret key is required.");

    const encrypted = await encryptSecretValue(value, PURPOSE);
    const existing = await SiteSecret.newQuery().where("site_id", siteId).where("key", normalized).first();

    if (existing) {
      await existing.update({ value_encrypted: encrypted });
      return;
    }

    await SiteSecret.create({
      site_id: siteId,
      key: normalized,
      value_encrypted: encrypted,
    });
  }

  async remove(siteId: number, key: string): Promise<void> {
    const normalized = normalizeSecretKey(key);
    if (!normalized) return;
    await SiteSecret.query().where("site_id", siteId).where("key", normalized).delete();
  }

  /** Decrypt for inject-at-deploy — never expose in UI. */
  async resolve(siteId: number): Promise<Record<string, string>> {
    const rows = await SiteSecret.newQuery().where("site_id", siteId).get();
    return resolveSecretRows(
      rows.map((r) => ({ key: r.key, value_encrypted: r.value_encrypted })),
      PURPOSE,
    );
  }
}

/** @deprecated Prefer hosting helpers directly. */
export async function encryptSecret(value: string): Promise<string> {
  return encryptSecretValue(value, PURPOSE);
}

/** @deprecated Prefer hosting helpers directly. */
export async function decryptSecret(payload: string): Promise<string | null> {
  return decryptSecretValue(payload, PURPOSE);
}

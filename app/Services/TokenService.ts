import {
  createToken,
  listTokens,
  revokeToken,
  verifyToken,
  type AccessToken,
} from "@shaferllc/keel/core";

/**
 * Thin wrapper around Keel core personal access tokens for the Cloud MCP/API.
 */
export class TokenService {
  async create(
    userId: number,
    name: string,
  ): Promise<{ plaintext: string; selector: string; name: string }> {
    const issued = await createToken(userId, {
      name: name.trim() || "MCP",
      abilities: ["*"],
    });
    return {
      plaintext: issued.token,
      selector: issued.selector,
      name: name.trim() || "MCP",
    };
  }

  async findUserId(plaintext: string): Promise<number | null> {
    const record = await verifyToken(plaintext);
    if (!record) return null;
    return Number(record.tokenableId);
  }

  async listFor(userId: number): Promise<AccessToken[]> {
    return listTokens(userId);
  }

  async revoke(userId: number, selector: string): Promise<void> {
    const tokens = await listTokens(userId);
    if (!tokens.some((t) => t.selector === selector)) return;
    await revokeToken(selector);
  }
}

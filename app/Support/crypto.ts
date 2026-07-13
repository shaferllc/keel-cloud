import { hash } from "@shaferllc/keel/core";
import { randomBytes } from "node:crypto";

/** URL-safe slug from a site name. */
export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "site"
  );
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export async function hashPasswordLike(value: string): Promise<string> {
  return hash.make(value);
}

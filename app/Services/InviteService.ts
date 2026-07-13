import { config } from "@shaferllc/keel/core";
import { canRegister, redeemInvite } from "@shaferllc/keel/gates";
import type { InviteCode } from "@shaferllc/keel/gates";

import type { User } from "../Models/User.js";

export type { GateCheck as InviteCheck } from "@shaferllc/keel/gates";
export { canRegister, redeemInvite };
export type { InviteCode };

export function isSuperuser(user: User): boolean {
  if (user.is_superuser) return true;
  const emails = config<string[]>("cloud.superuserEmails", []);
  return emails.includes(user.email.toLowerCase());
}

export async function ensureSuperuserFlag(user: User): Promise<User> {
  if (user.is_superuser) return user;
  const emails = config<string[]>("cloud.superuserEmails", []);
  if (!emails.includes(user.email.toLowerCase())) return user;
  await user.update({ is_superuser: true });
  return user;
}

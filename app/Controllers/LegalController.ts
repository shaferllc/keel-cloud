import type { Ctx } from "@shaferllc/keel/core";
import { auth, view } from "@shaferllc/keel/core";

import type { User } from "../Models/User.js";
import { AbuseReport } from "../Models/AbuseReport.js";
import Terms from "../../resources/views/legal/terms.js";
import Abuse from "../../resources/views/legal/abuse.js";

export class LegalController {
  async terms(c: Ctx) {
    return c.html(await view(Terms, {}));
  }

  async showAbuse(c: Ctx) {
    return c.html(await view(Abuse, { sent: false, error: null }));
  }

  async reportAbuse(c: Ctx) {
    const user = await auth().user<User>();
    const body = await c.req.parseBody();
    const details = String(body.details ?? "").trim();
    if (details.length < 10) {
      return c.html(
        await view(Abuse, { sent: false, error: "Please include enough detail for us to act." }),
        422,
      );
    }

    await AbuseReport.create({
      user_id: user?.id ?? null,
      site_id: body.site_id ? Number(body.site_id) : null,
      email: String(body.email ?? user?.email ?? "").trim() || null,
      url: String(body.url ?? "").trim() || null,
      details,
      status: "open",
    });

    return c.html(await view(Abuse, { sent: true, error: null }));
  }
}

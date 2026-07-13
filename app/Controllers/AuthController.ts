import type { Ctx } from "@shaferllc/keel/core";
import { auth, hash, session, validate, view } from "@shaferllc/keel/core";
import { attempt, completeTwoFactor, requestPasswordReset, resetPassword } from "@shaferllc/keel/accounts";
import { createTeam, switchTeam } from "@shaferllc/keel/teams";
import { z } from "zod";

import { User } from "../Models/User.js";
import { canRegister, redeemInvite, ensureSuperuserFlag } from "../Services/InviteService.js";
import Login from "../../resources/views/auth/login.js";
import Register from "../../resources/views/auth/register.js";
import TwoFactor from "../../resources/views/auth/two-factor.js";
import Forgot from "../../resources/views/auth/forgot.js";

const Credentials = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const NewUser = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  invite_code: z.string().optional(),
});

export class AuthController {
  async showLogin(c: Ctx) {
    return c.html(await view(Login, { error: null }));
  }

  async login(c: Ctx) {
    const { email, password } = await validate(Credentials, await c.req.parseBody());

    const result = await attempt(email, password);

    if (result.status === "failed") {
      return c.html(await view(Login, { error: "Those credentials don't match." }), 401);
    }

    if (result.status === "two-factor") {
      session().put("2fa_challenge", result.challenge);
      return c.redirect("/two-factor");
    }

    auth().login(result.user.id);
    const user = await User.find(result.user.id);
    if (user) await ensureSuperuserFlag(user);
    return c.redirect("/dashboard");
  }

  async showTwoFactor(c: Ctx) {
    return c.html(await view(TwoFactor, { error: null }));
  }

  async twoFactor(c: Ctx) {
    const body = await c.req.parseBody();
    const challenge = session().get("2fa_challenge") as string | undefined;

    if (!challenge) return c.redirect("/login");

    const user = await completeTwoFactor(challenge, String(body.code ?? ""));

    if (!user) {
      return c.html(await view(TwoFactor, { error: "That code isn't valid." }), 401);
    }

    session().forget("2fa_challenge");
    auth().login(user.id);

    return c.redirect("/dashboard");
  }

  async showRegister(c: Ctx) {
    return c.html(await view(Register, { error: null }));
  }

  async register(c: Ctx) {
    const data = await validate(NewUser, await c.req.parseBody());

    const gate = await canRegister(data.email, data.invite_code);
    if (!gate.ok) {
      return c.html(await view(Register, { error: gate.reason }), 403);
    }

    if (await User.newQuery().where("email", data.email.toLowerCase()).first()) {
      return c.html(await view(Register, { error: "That email is already registered." }), 422);
    }

    let user = await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      password: await hash.make(data.password),
    });

    user = await ensureSuperuserFlag(user);

    if (gate.via === "code" && gate.invite) {
      await redeemInvite(gate.invite);
    }

    const team = await createTeam(`${data.name}'s team`, user.id);
    await switchTeam(user.id, team.id);

    auth().login(user.id);
    return c.redirect("/dashboard");
  }

  logout(c: Ctx) {
    auth().logout();
    return c.redirect("/");
  }

  async showForgot(c: Ctx) {
    return c.html(await view(Forgot, { sent: false }));
  }

  async forgot(c: Ctx) {
    const body = await c.req.parseBody();
    await requestPasswordReset(String(body.email ?? ""));
    return c.html(await view(Forgot, { sent: true }));
  }

  async reset(c: Ctx) {
    const body = await c.req.parseBody();

    const ok = await resetPassword(String(body.token ?? ""), String(body.password ?? ""));
    if (!ok) return c.text("That reset link is invalid or has expired.", 422);

    return c.redirect("/login");
  }
}

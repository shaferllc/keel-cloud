import type { Ctx } from "@shaferllc/keel/core";
import { auth, view } from "@shaferllc/keel/core";
import {
  acceptInvitation,
  createTeam,
  currentTeam,
  invite,
  pendingInvitations,
  switchTeam,
  teamsFor,
  type Role,
} from "@shaferllc/keel/teams";

import type { User } from "../Models/User.js";
import Teams from "../../resources/views/teams/index.js";

export class TeamController {
  async index(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    const teamId = currentTeam();

    return c.html(
      await view(Teams, {
        teams: (await teamsFor(user.id)).map((t) => ({ id: t.id, name: t.name })),
        current: typeof teamId === "number" ? teamId : null,
        projects: [],
        invitations: teamId ? await pendingInvitations(teamId) : [],
      }),
    );
  }

  async store(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    const body = await c.req.parseBody();
    await createTeam(String(body.name ?? "New team"), user.id);

    return c.redirect("/teams");
  }

  async switch(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    const body = await c.req.parseBody();
    await switchTeam(user.id, Number(body.team_id));

    return c.redirect("/teams");
  }

  async invite(c: Ctx) {
    const teamId = currentTeam();
    if (typeof teamId !== "number") return c.redirect("/teams");

    const body = await c.req.parseBody();
    await invite(teamId, String(body.email ?? ""), (body.role as Role) ?? "member");

    return c.redirect("/teams");
  }

  async accept(c: Ctx) {
    const user = await auth().user<User>();
    if (!user) return c.redirect("/login");

    const team = await acceptInvitation(c.req.param("token") ?? "", user.id, user.email);

    return team ? c.redirect("/teams") : c.text("That invitation is invalid or has expired.", 422);
  }
}

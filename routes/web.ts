import type { Router, Ctx } from "@shaferllc/keel/core";
import { auth } from "@shaferllc/keel/core";

import { AuthController } from "../app/Controllers/AuthController.js";
import { TeamController } from "../app/Controllers/TeamController.js";
import { DashboardController } from "../app/Controllers/DashboardController.js";
import { HomeController } from "../app/Controllers/HomeController.js";
import { SiteController } from "../app/Controllers/SiteController.js";
import { AdminController } from "../app/Controllers/AdminController.js";
import { TokenController } from "../app/Controllers/ApiTokenController.js";
import { CloudApiController } from "../app/Controllers/CloudApiController.js";
import { BillingController } from "../app/Controllers/BillingController.js";
import { LegalController } from "../app/Controllers/LegalController.js";

const authenticated = async (c: Ctx, next: () => Promise<void>) => {
  if (auth().guest()) return c.redirect("/login");
  await next();
};

export default function routes(router: Router): void {
  router.get("/", [HomeController, "index"]);
  router.get("/health", (c: Ctx) => c.json({ ok: true, service: "keel-cloud" }));
  router.get("/terms", [LegalController, "terms"]);
  router.get("/abuse", [LegalController, "showAbuse"]);
  router.post("/abuse", [LegalController, "reportAbuse"]);

  router.get("/login", [AuthController, "showLogin"]).name("login");
  router.post("/login", [AuthController, "login"]);

  router.get("/two-factor", [AuthController, "showTwoFactor"]);
  router.post("/two-factor", [AuthController, "twoFactor"]);

  router.get("/register", [AuthController, "showRegister"]).name("register");
  router.post("/register", [AuthController, "register"]);

  router.post("/logout", [AuthController, "logout"]).name("logout");

  router.get("/forgot-password", [AuthController, "showForgot"]);
  router.post("/forgot-password", [AuthController, "forgot"]);
  router.post("/reset-password", [AuthController, "reset"]);

  router.get("/dashboard", [DashboardController, "index"]).middleware(authenticated).name("dashboard");
  router.post("/two-factor/enable", [DashboardController, "startTwoFactor"]).middleware(authenticated);

  router.get("/teams", [TeamController, "index"]).middleware(authenticated).name("teams");
  router.post("/teams", [TeamController, "store"]).middleware(authenticated);
  router.post("/teams/switch", [TeamController, "switch"]).middleware(authenticated);
  router.post("/teams/invite", [TeamController, "invite"]).middleware(authenticated);
  router.get("/invitations/:token", [TeamController, "accept"]).middleware(authenticated);

  router.get("/sites", [SiteController, "index"]).middleware(authenticated);
  router.get("/sites/new", [SiteController, "create"]).middleware(authenticated);
  router.post("/sites", [SiteController, "store"]).middleware(authenticated);
  router.get("/sites/:id", [SiteController, "show"]).middleware(authenticated);
  router.post("/sites/:id/preview", [SiteController, "preview"]).middleware(authenticated);
  router.post("/sites/:id/publish", [SiteController, "publish"]).middleware(authenticated);
  router.post("/sites/:id/secrets", [SiteController, "storeSecret"]).middleware(authenticated);
  router.post("/sites/:id/secrets/delete", [SiteController, "destroySecret"]).middleware(authenticated);
  router.get("/sites/:id/export", [SiteController, "exportSite"]).middleware(authenticated);
  router.get("/sites/:id/export/sql", [SiteController, "exportSql"]).middleware(authenticated);
  router.post("/sites/:id/custom-domain", [SiteController, "setCustomDomain"]).middleware(authenticated);
  router.post("/sites/:id/custom-domain/attach", [SiteController, "attachCustomDomain"]).middleware(authenticated);
  router.post("/sites/:id/custom-domain/clear", [SiteController, "clearCustomDomain"]).middleware(authenticated);
  router.post("/sites/:id/delete", [SiteController, "destroy"]).middleware(authenticated);
  router.post("/sites/:id/restore", [SiteController, "restore"]).middleware(authenticated);

  router.get("/tokens", [TokenController, "index"]).middleware(authenticated);
  router.post("/tokens", [TokenController, "store"]).middleware(authenticated);
  router.post("/tokens/:selector/delete", [TokenController, "destroy"]).middleware(authenticated);

  router.get("/billing", [BillingController, "index"]).middleware(authenticated);
  router.post("/billing/checkout", [BillingController, "checkout"]).middleware(authenticated);
  router.post("/billing/portal", [BillingController, "portal"]).middleware(authenticated);
  router.get("/billing/success", [BillingController, "success"]).middleware(authenticated);

  router.get("/admin", [AdminController, "index"]).middleware(authenticated);
  router.post("/admin/invites", [AdminController, "createInvite"]).middleware(authenticated);
  router.post("/admin/allowlist", [AdminController, "allowlist"]).middleware(authenticated);
  router.post("/admin/sites/:id/suspend", [AdminController, "suspendSite"]).middleware(authenticated);

  // MCP / agent API
  router.get("/api/v1/me", [CloudApiController, "me"]);
  router.get("/api/v1/billing", [CloudApiController, "billing"]);
  router.post("/api/v1/billing/checkout", [CloudApiController, "billingCheckout"]);
  router.post("/api/v1/billing/portal", [CloudApiController, "billingPortal"]);
  router.get("/api/v1/sites", [CloudApiController, "listSites"]);
  router.post("/api/v1/sites", [CloudApiController, "createSite"]);
  router.get("/api/v1/sites/:id", [CloudApiController, "getSite"]);
  router.post("/api/v1/sites/:id/delete", [CloudApiController, "deleteSite"]);
  router.post("/api/v1/sites/:id/restore", [CloudApiController, "restoreSite"]);
  router.get("/api/v1/sites/:id/export", [CloudApiController, "exportSite"]);
  router.get("/api/v1/sites/:id/export/sql", [CloudApiController, "exportSql"]);
  router.post("/api/v1/sites/:id/preview", [CloudApiController, "preview"]);
  router.post("/api/v1/sites/:id/publish", [CloudApiController, "publish"]);
  router.get("/api/v1/sites/:id/deploys", [CloudApiController, "deploys"]);
  router.get("/api/v1/sites/:id/secrets", [CloudApiController, "listSecrets"]);
  router.put("/api/v1/sites/:id/secrets", [CloudApiController, "putSecret"]);
  router.delete("/api/v1/sites/:id/secrets", [CloudApiController, "deleteSecret"]);
  router.put("/api/v1/sites/:id/custom-domain", [CloudApiController, "setCustomDomain"]);
  router.delete("/api/v1/sites/:id/custom-domain", [CloudApiController, "clearCustomDomain"]);
}

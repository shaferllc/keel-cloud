import { env } from "@shaferllc/keel/core";

/**
 * Billing — team is the Stripe customer (not the user).
 * Webhook: POST /billing/webhook/stripe
 */
export default {
  default: env("BILLING_GATEWAY", "stripe"),
  currency: env("BILLING_CURRENCY", "usd"),
  billableModel: "Team",
  webhook: { path: "billing/webhook" },
  gateways: {
    stripe: {
      key: env("STRIPE_SECRET_KEY", ""),
      webhookSecret: env("STRIPE_WEBHOOK_SECRET", ""),
      publishableKey: env("STRIPE_PUBLISHABLE_KEY", ""),
    },
    paddle: {
      key: env("PADDLE_API_KEY", ""),
      webhookSecret: env("PADDLE_WEBHOOK_SECRET", ""),
      clientToken: env("PADDLE_CLIENT_TOKEN", ""),
      sandbox: env("PADDLE_SANDBOX", false),
    },
  },
};

import { ServiceProvider, setUserProvider } from "@shaferllc/keel/core";
import { resolveBillableUsing } from "@shaferllc/keel/billing";

import { User } from "../Models/User.js";
import { Team } from "../Models/Team.js";

export class AppServiceProvider extends ServiceProvider {
  register(): void {}

  boot(): void {
    // How `auth().user()` loads the signed-in user from the id in the session.
    setUserProvider((id) => User.find(Number(id)));

    // Checkout webhooks create subscription rows via customer id → team.
    resolveBillableUsing(async (customerId) => {
      const team = await Team.query().where("billing_customer_id", customerId).first();
      if (!team) return null;
      return { id: Number(team.id), type: "Team" };
    });
  }
}

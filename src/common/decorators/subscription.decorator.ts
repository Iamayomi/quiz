import { SetMetadata } from "@nestjs/common";

export const SUBSCRIPTION_KEY = "requires_subscription";

export const RequireSubscription = () => SetMetadata(SUBSCRIPTION_KEY, true);

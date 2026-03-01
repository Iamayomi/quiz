import { SubscriptionPlan } from "../enums";

export interface SubscriptionBenefit {
  title: string;
  description: string;
}

export interface SubscriptionPlanDetails {
  plan: SubscriptionPlan;
  name: string;
  price: number;
  currency: string;
  billing_cycle_months: number;
  is_popular?: boolean;
  savings_percent?: number;
  perks?: string[];
}

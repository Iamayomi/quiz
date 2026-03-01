/*
 * Subscription plan seed data
 */
import { SubscriptionPlan } from "@/common";

export interface SubscriptionPlanSeed {
  plan: SubscriptionPlan;
  name: string;
  price: number;
  currency?: string;
  billingCycleMonths: number;
  isPopular?: boolean;
  savingsPercent?: number;
  perks?: string[];
  isActive?: boolean;
}

export interface SubscriptionBenefitSeed {
  title: string;
  description: string;
  isActive?: boolean;
  sortOrder?: number;
}

export const SUBSCRIPTION_PLAN_SEEDS: SubscriptionPlanSeed[] = [
  {
    plan: SubscriptionPlan.MONTHLY,
    name: "Monthly",
    price: 2500,
    currency: "NGN",
    billingCycleMonths: 1,
    isPopular: true,
    perks: ["All pro features included", "Cancel anytime"],
  },
  {
    plan: SubscriptionPlan.QUARTERLY,
    name: "Quarterly",
    price: 6000,
    currency: "NGN",
    billingCycleMonths: 3,
    savingsPercent: 20,
    perks: ["All pro features included", "Priority support"],
  },
  {
    plan: SubscriptionPlan.YEARLY,
    name: "Yearly",
    price: 20000,
    currency: "NGN",
    billingCycleMonths: 12,
    savingsPercent: 33,
    perks: [
      "All pro features included",
      "Priority support",
      "Offline download access",
    ],
  },
];

export const SUBSCRIPTION_BENEFIT_SEEDS: SubscriptionBenefitSeed[] = [
  {
    title: "Full Access to Past Questions",
    description: "Over 10,000+ WAEC & JAMB past questions with solutions",
    sortOrder: 1,
  },
  {
    title: "Video Tutorials",
    description: "Watch detailed explanation videos for complex topics",
    sortOrder: 2,
  },
  {
    title: "Performance Analytics",
    description: "Track your progress with detailed statistics and insights",
    sortOrder: 3,
  },
  {
    title: "Expert Support",
    description: "Get answers to your questions from qualified tutors",
    sortOrder: 4,
  },
];

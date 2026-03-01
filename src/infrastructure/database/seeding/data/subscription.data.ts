/*
 * Subscription seed data
 */
import { SubscriptionPlan, SubscriptionStatus } from "@/common";

export interface SubscriptionSeed {
  userEmail: string;
  plan: SubscriptionPlan;
  status?: SubscriptionStatus;
  amount: number;
  currency?: string;
  startedAt?: Date;
  endsAt?: Date;
  durationMonths?: number;
  canceledAt?: Date | null;
  provider?: string;
  providerRef?: string;
  metadata?: Record<string, any>;
}

export const SUBSCRIPTION_SEEDS: SubscriptionSeed[] = [
  {
    userEmail: "pro.student@elevot.test",
    plan: SubscriptionPlan.MONTHLY,
    status: SubscriptionStatus.ACTIVE,
    amount: 2500,
    currency: "NGN",
    startedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    durationMonths: 1,
    provider: "paystack",
    providerRef: "seed_psk_001",
    metadata: { channel: "card" },
  },
  {
    userEmail: "admin@elevot.test",
    plan: SubscriptionPlan.YEARLY,
    status: SubscriptionStatus.ACTIVE,
    amount: 20000,
    currency: "NGN",
    startedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    durationMonths: 12,
    provider: "paystack",
    providerRef: "seed_psk_002",
    metadata: { channel: "bank_transfer" },
  },
  {
    userEmail: "student@elevot.test",
    plan: SubscriptionPlan.MONTHLY,
    status: SubscriptionStatus.EXPIRED,
    amount: 2500,
    currency: "NGN",
    startedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
    durationMonths: 1,
    provider: "paystack",
    providerRef: "seed_psk_003",
    metadata: { channel: "card" },
  },
];

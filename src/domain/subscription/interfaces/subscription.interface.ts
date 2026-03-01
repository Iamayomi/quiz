import type { SubscriptionPlan, SubscriptionStatus } from "@/common";

export interface SubscriptionPlanSnapshotProps {
  id?: string;
  plan: SubscriptionPlan;
  name: string;
  price: number;
  currency: string;
  billing_cycle_months: number;
  is_popular: boolean;
  savings_percent?: number | null;
  perks?: string[];
  is_active: boolean;
}

export interface SubscriptionPlanProps extends SubscriptionPlanSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface SubscriptionPlanResponse {
  id: string;
  plan: SubscriptionPlan;
  name: string;
  price: number;
  currency: string;
  billing_cycle_months: number;
  is_popular: boolean;
  savings_percent?: number | null;
  perks: string[];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface SubscriptionBenefitSnapshotProps {
  id?: string;
  title: string;
  description: string;
  is_active: boolean;
  sort_order: number;
}

export interface SubscriptionBenefitProps extends SubscriptionBenefitSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface SubscriptionBenefitResponse {
  id: string;
  title: string;
  description: string;
  is_active: boolean;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export interface SubscriptionPlanWithBenefitsResponse extends SubscriptionPlanResponse {
  benefits: SubscriptionBenefitResponse[];
}

export interface SubscriptionSnapshotProps {
  id?: string;
  user_id: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  amount: number;
  currency: string;
  started_at: Date;
  ends_at?: Date | null;
  canceled_at?: Date | null;
  provider?: string | null;
  provider_ref?: string | null;
  metadata?: Record<string, any>;
}

export interface SubscriptionProps extends SubscriptionSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface SubscriptionResponse {
  id: string;
  user_id: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  amount: number;
  currency: string;
  started_at: Date;
  ends_at?: Date | null;
  canceled_at?: Date | null;
  provider?: string | null;
  provider_ref?: string | null;
  metadata?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

export interface GetSubscriptionPlansResponse {
  plans: SubscriptionPlanWithBenefitsResponse[];
}

export interface GetSubscriptionPlanResponse {
  plan: SubscriptionPlanResponse;
  benefits: SubscriptionBenefitResponse[];
}

export interface GetCurrentSubscriptionResponse {
  subscription: SubscriptionResponse | null;
  is_subscribed: boolean;
}

export interface SubscriptionActionResponse {
  subscription: SubscriptionResponse | null;
  is_subscribed: boolean;
}

export interface SubscriptionPlanMetricsResponse {
  id: string;
  plan: SubscriptionPlan;
  name: string;
  price: number;
  currency: string;
  billing_cycle_months: number;
  is_popular: boolean;
  savings_percent: number | null;
  perks: string[];
  is_active: boolean;
  active_subscriptions: number;
  total_students: number;
  revenue_rate: number;
}

export interface AdminActiveSubscriptionPlansResponse {
  plans: SubscriptionPlanMetricsResponse[];
  total_active_plans: number;
}

export interface DeleteSubscriptionPlanResponse {
  success: boolean;
}

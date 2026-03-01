import type {
  PaymentProvider,
  PaymentStatus,
  SubscriptionPlan,
} from "@/common";

export interface PaymentTransactionSnapshotProps {
  id?: string;
  user_id?: string | null;
  subscription_id?: string | null;
  plan?: SubscriptionPlan | null;
  provider: PaymentProvider;
  provider_reference?: string | null;
  merchant_reference?: string | null;
  status: PaymentStatus;
  amount: number;
  currency: string;
  channel?: string | null;
  response_code?: string | null;
  response_message?: string | null;
  raw_payload?: Record<string, any>;
  paid_at?: Date | null;
}

export interface PaymentTransactionProps extends PaymentTransactionSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface PaymentTransactionResponse {
  id: string;
  user_id?: string | null;
  subscription_id?: string | null;
  plan?: SubscriptionPlan | null;
  provider: PaymentProvider;
  provider_reference?: string | null;
  merchant_reference?: string | null;
  status: PaymentStatus;
  amount: number;
  currency: string;
  channel?: string | null;
  response_code?: string | null;
  response_message?: string | null;
  raw_payload?: Record<string, any>;
  paid_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface InitializeSubscriptionPaymentResponse {
  subscription_id: string;
  merchant_reference: string;
  transaction_id: string;
  plan: SubscriptionPlan;
  amount: number;
  currency: string;
  customer: {
    email: string;
    full_name: string;
    phone?: string | null;
  };
}

export interface AdminGetPaymentTransactionsResponse {
  transactions: PaymentTransactionResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
  request?: Record<string, any>;
}

export interface PaymentIssueSummary {
  issue: string;
  count: number;
}

export interface AdminPaymentIssuesResponse {
  total_failed: number;
  issues: PaymentIssueSummary[];
  range: {
    from: string | null;
    to: string | null;
  };
  request?: Record<string, any>;
}

export interface RevenueByChannelItem {
  channel: string;
  total_revenue: number;
  total_transactions: number;
}

export interface AdminRevenueByChannelResponse {
  total_revenue: number;
  channels: RevenueByChannelItem[];
}

export interface RevenueTrendSeriesItem {
  period: string;
  total_revenue: number;
  total_transactions: number;
}

export interface RevenueTrendResponse {
  interval: "daily" | "weekly" | "monthly";
  range: {
    from: string;
    to: string;
  };
  total_revenue: number;
  series: RevenueTrendSeriesItem[];
}

export interface RevenueTrendAllResponse {
  daily: RevenueTrendResponse;
  weekly: RevenueTrendResponse;
  monthly: RevenueTrendResponse;
  request?: Record<string, any>;
}

export type AdminRevenueTrendResponse =
  | RevenueTrendResponse
  | RevenueTrendAllResponse;

export interface PaymentStatsResponse {
  active_plans: number;
  renewals_due: number;
  failed_payments: number;
  revenue_rate: number;
}

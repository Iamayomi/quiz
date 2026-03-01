import type { DataUsageDirection, DataUsageFeature } from "@/common";

export interface DataUsageEventSnapshotProps {
  id?: string;
  user_id: string;
  device_id: string;
  feature: DataUsageFeature;
  direction: DataUsageDirection;
  bytes: number;
  occurred_at: Date;
  meta?: Record<string, any>;
}

export interface DataUsageEventProps extends DataUsageEventSnapshotProps {
  created_at?: Date;
}

export interface DataUsageEventResponse {
  id: string;
  user_id: string;
  device_id: string;
  feature: DataUsageFeature;
  direction: DataUsageDirection;
  bytes: number;
  occurred_at: Date;
  meta?: Record<string, any>;
  created_at: Date;
}

export interface DataUsageSummaryResponse {
  user_id: string;
  device_id: string | null;
  month: {
    year: number;
    month: number;
    label: string;
  };
  totals: {
    total_bytes: number;
    download_bytes: number;
    upload_bytes: number;
  };
  history_last_days: Array<{
    date: string;
    label: string;
    bytes: number;
  }>;
  usage_by_feature: Array<{
    feature: DataUsageFeature;
    bytes: number;
    percent: number;
  }>;
  request: {
    month?: string;
    device_id?: string;
    days?: number;
    user_id?: string;
  };
}

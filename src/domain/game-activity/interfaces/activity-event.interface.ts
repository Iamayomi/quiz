import { ActivityEventType } from "@/common";

export interface ActivityEventSnapshotProps {
  id?: string;
  user_id: string;
  event_type: ActivityEventType;
  metadata: Record<string, unknown>;
}

export interface ActivityEventProps extends ActivityEventSnapshotProps {
  created_at?: Date;
}

export interface ActivityEventResponse {
  id: string;
  user_id: string;
  event_type: ActivityEventType;
  metadata: Record<string, unknown>;
  created_at: Date;
}

export interface GamePaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

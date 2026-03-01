import { XpSourceType } from "@/common";

export interface XpTransactionSnapshotProps {
  id?: string;
  user_id: string;
  source_type: XpSourceType;
  source_id: string;
  xp_amount: number;
}

export interface XpTransactionProps extends XpTransactionSnapshotProps {
  created_at?: Date;
}

export interface XpTransactionResponse {
  id: string;
  user_id: string;
  source_type: XpSourceType;
  source_id: string;
  xp_amount: number;
  created_at: Date;
}

export interface AddXpTransactionResponse {
  transaction: XpTransactionResponse;
  total_xp: number;
  level: number;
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

import { BadgeConditionType, BadgeRarity } from "@/common";

export interface BadgeSnapshotProps {
  id?: string;
  name: string;
  description?: string | null;
  icon_url?: string | null;
  rarity: BadgeRarity;
  condition_type: BadgeConditionType;
  condition_value: number;
  is_active: boolean;
}

export interface BadgeProps extends BadgeSnapshotProps {
  created_at?: Date;
  updated_at?: Date;
}

export interface BadgeResponse {
  id: string;
  name: string;
  description?: string | null;
  icon_url?: string | null;
  rarity: BadgeRarity;
  condition_type: BadgeConditionType;
  condition_value: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

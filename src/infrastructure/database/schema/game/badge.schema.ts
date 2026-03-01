import {
  BadgeColumn,
  BadgeConditionType,
  BadgeRarity,
  PgEnumName,
  PgTableName,
} from "@/common";
import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const badgeRarityEnum = pgEnum(PgEnumName.BADGE_RARITY, BadgeRarity);
export const badgeConditionTypeEnum = pgEnum(
  PgEnumName.BADGE_CONDITION_TYPE,
  BadgeConditionType
);

export const badgesTable = pgTable(PgTableName.BADGES, {
  id: uuid(BadgeColumn.ID).primaryKey().defaultRandom(),

  name: text(BadgeColumn.NAME).notNull(),
  description: text(BadgeColumn.DESCRIPTION),
  iconUrl: text(BadgeColumn.ICON_URL),
  rarity: badgeRarityEnum(BadgeColumn.RARITY).notNull(),
  conditionType: badgeConditionTypeEnum(BadgeColumn.CONDITION_TYPE).notNull(),
  conditionValue: integer(BadgeColumn.CONDITION_VALUE).notNull(),
  isActive: boolean(BadgeColumn.IS_ACTIVE).default(true).notNull(),

  createdAt: timestamp(BadgeColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(BadgeColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

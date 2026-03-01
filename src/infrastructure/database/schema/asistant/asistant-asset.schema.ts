import {
  AsistantAssetColumn,
  AsistantAssetType,
  PgEnumName,
  PgTableName,
} from "@/common";
import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { usersTable } from "../user/user.schema";
import { asistantSessionsTable } from "./asistant-session.schema";

export const asistantAssetTypeEnum = pgEnum(PgEnumName.ASISTANT_ASSET_TYPE, AsistantAssetType);

export const asistantAssetsTable = pgTable(PgTableName.ASISTANT_ASSETS, {
  id: uuid(AsistantAssetColumn.ID).primaryKey().defaultRandom(),

  sessionId: uuid(AsistantAssetColumn.SESSION_ID).references(() => asistantSessionsTable.id, {
    onDelete: "set null",
  }),

  userId: uuid(AsistantAssetColumn.USER_ID)
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  type: asistantAssetTypeEnum(AsistantAssetColumn.TYPE).notNull(),

  url: text(AsistantAssetColumn.URL).notNull(),

  mimeType: text(AsistantAssetColumn.MIME_TYPE),

  sizeBytes: integer(AsistantAssetColumn.SIZE_BYTES),

  originalName: text(AsistantAssetColumn.ORIGINAL_NAME),

  provider: text(AsistantAssetColumn.PROVIDER),

  providerId: text(AsistantAssetColumn.PROVIDER_ID),

  createdAt: timestamp(AsistantAssetColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
});

import {
  OtpStatus,
  OtpType,
  PgEnumName,
  PgTableName,
  OtpColumn,
} from "@/common";
import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  integer,
  pgEnum,
} from "drizzle-orm/pg-core";

export const otpTypeEnum = pgEnum(PgEnumName.OTP_TYPE, OtpType);

export const otpStatusEnum = pgEnum(PgEnumName.OTP_STATUS, OtpStatus);

export const otpCodesTable = pgTable(
  PgTableName.OTP_CODES,
  {
    id: uuid(OtpColumn.ID).primaryKey().defaultRandom(),

    reference: varchar(OtpColumn.REFERENCE, { length: 64 }).notNull(),
    otp: varchar(OtpColumn.OTP, { length: 10 }).notNull(), // usually 6-digit string

    userId: uuid(OtpColumn.USER_ID).notNull(),
    email: varchar(OtpColumn.EMAIL, { length: 255 }).notNull(),

    type: otpTypeEnum(OtpColumn.TYPE)
      .default(OtpType.EMAIL_VERIFICATION)
      .notNull(),
    status: otpStatusEnum(OtpColumn.STATUS)
      .default(OtpStatus.PENDING)
      .notNull(),

    attempts: integer(OtpColumn.ATTEMPTS).default(0).notNull(),
    maxAttempts: integer(OtpColumn.MAX_ATTEMPTS).default(3).notNull(),

    expiresAt: timestamp(OtpColumn.EXPIRES_AT, {
      withTimezone: true,
    }).notNull(),
    verifiedAt: timestamp(OtpColumn.VERIFIED_AT, { withTimezone: true }),

    createdAt: timestamp(OtpColumn.CREATED_AT, { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp(OtpColumn.UPDATED_AT, { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  }
  // (table) => ({
  //   // Unique constraint on reference
  //   referenceUniqueIdx: uniqueIndex('otp_codes_reference_key').on(table.reference),

  //   // Indexes for fast lookups
  //   userIdIdx: index('otp_codes_user_id_idx').on(table.userId),
  //   emailIdx: index('otp_codes_email_idx').on(table.email),
  //   typeIdx: index('otp_codes_type_idx').on(table.type),
  //   statusIdx: index('otp_codes_status_idx').on(table.status),
  //   expiresAtIdx: index('otp_codes_expires_at_idx').on(table.expiresAt),
  //   createdAtIdx: index('otp_codes_created_at_idx').on(table.createdAt),

  //   // Composite indexes for common queries
  //   userTypeStatusIdx: index('otp_codes_user_type_status_idx').on(
  //     table.userId,
  //     table.type,
  //     table.status,
  //   ),

  //   // TTL Index: Auto-delete expired OTPs after 24 hours
  //   // PostgreSQL does NOT support TTL indexes like MongoDB
  //   // We use a cron job instead → see below
  // }),
);

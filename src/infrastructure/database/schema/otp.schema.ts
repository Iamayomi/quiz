import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  integer,
  pgEnum,
} from 'drizzle-orm/pg-core';

export const otpTypeEnum = pgEnum('otp_type', [
  'EMAIL_VERIFICATION',
  'PASSWORD_RESET',
  'LOGIN',
]);

export const otpStatusEnum = pgEnum('otp_status', [
  'PENDING',
  'VERIFIED',
  'EXPIRED',
  'FAILED',
  'CANCELLED',
]);

export const otpCodesTable = pgTable(
  'otp_codes',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    reference: varchar('reference', { length: 64 }).notNull(),
    otp: varchar('otp', { length: 10 }).notNull(), // usually 6-digit string

    userId: uuid('user_id').notNull(),
    email: varchar('email', { length: 255 }).notNull(),

    type: otpTypeEnum('type').default('EMAIL_VERIFICATION').notNull(),
    status: otpStatusEnum('status').default('PENDING').notNull(),

    attempts: integer('attempts').default(0).notNull(),
    maxAttempts: integer('max_attempts').default(3).notNull(),

    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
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
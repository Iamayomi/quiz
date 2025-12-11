
import {
  pgTable,
  text,
  uuid,
  boolean,
  timestamp,
  integer,
  pgEnum,
} from 'drizzle-orm/pg-core';


// Enum for user status
export const userStatusEnum = pgEnum('user_status', [
  'ACTIVE',
  'SUSPENDED',
  'DELETED',
]);

// Enum for provider (Google, Apple etc.)
export const authProviderEnum = pgEnum('auth_provider', [
  'EMAIL',
  'GOOGLE',
  'APPLE',
]);

export const departmentEnum = pgEnum('department', [
  'ART',
  'SCIENCE',
  'COMMERCIAL',
]);

export const usersTable = pgTable('users', {
  // Core identity
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull(),
  username: text('username').unique(), // optional unique username
  phone: text('phone'),

  // Avatar
  avatarUrl: text('avatar_url').notNull(),

  // Password (null for social login)
  passwordHash: text('password_hash'), // we store hash, never plain password

  // Verification & Status
  isEmailVerified: boolean('is_email_verified').default(false).notNull(),
  status: userStatusEnum('status').default('ACTIVE').notNull(),

  // Academic / App specific
  yearOfExams: integer('year_of_exams'), // e.g., 2025, 2026
  department: text('department').notNull(), // e.g., "Science"

  // OAuth / Social login
  provider: authProviderEnum('provider').default('EMAIL'),
  providerId: text('provider_id'), // Google ID, Apple ID, etc.

  // Subscription
  isPro: boolean('is_pro').default(false).notNull(),

  // Activity tracking
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),

  // Timestamps
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
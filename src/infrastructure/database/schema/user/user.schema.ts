import {
  AuthProvider,
  DepartmentType,
  PgEnumName,
  PgTableName,
  Role,
  UserStatus,
  DEFAULT_APPEARANCE,
  DEFAULT_LANGUAGE,
  DEFAULT_NOTIFICATION,
  LanguageCode,
  Appearance,
  NotificationSettings,
  LanguageOptions,
} from "@/common";
import { UserColumn } from "@/common";
import {
  pgTable,
  text,
  uuid,
  boolean,
  timestamp,
  pgEnum,
  jsonb,
} from "drizzle-orm/pg-core";

// Enum for user status
export const userStatusEnum = pgEnum(PgEnumName.USER_STATUS, UserStatus);

// Enum for user language
export const userLanguageEnum = pgEnum(PgEnumName.USER_LANGUAGE, LanguageCode);

// Enum for provider (Google, Apple etc.)
export const authProviderEnum = pgEnum(PgEnumName.AUTH_PROVIDER, AuthProvider);

export const departmentEnum = pgEnum(PgEnumName.DEPARTMENT, DepartmentType);

export const roleEnum = pgEnum(PgEnumName.ROLES, Role);

export const usersTable = pgTable(PgTableName.USERS, {
  // Core identity
  id: uuid(UserColumn.ID).primaryKey().defaultRandom(),

  // Contact & Profile
  email: text(UserColumn.EMAIL).notNull().unique(),

  // Full name is required for display purposes, but username is optional and can be used for vanity URLs or display if provided
  fullName: text(UserColumn.FULL_NAME).notNull(),

  // Optional username for display, can be null but if provided must be unique
  username: text(UserColumn.USERNAME).unique(), // optional unique username

  // Optional phone number with unique constraint
  phone: text(UserColumn.PHONE).unique(),

  // Roles
  roles: roleEnum(UserColumn.ROLES)
    .array()
    .default([Role.USER, Role.STUDENT])
    .notNull(),

  // Avatar
  avatarUrl: text(UserColumn.AVATAR_URL).notNull(),

  // Password (null for social login)
  passwordHash: text(UserColumn.PASSWORD_HASH), // we store hash, never plain password

  // Verification & Status
  isEmailVerified: boolean(UserColumn.IS_EMAIL_VERIFIED)
    .default(false)
    .notNull(),
  status: userStatusEnum(UserColumn.STATUS)
    .default(UserStatus.PENDING_VERIFICATION)
    .notNull(),

  // Optional fields for educational years and department, which can be used for personalized content and analytics
  yearOfExams: text(UserColumn.YEAR_OF_EXAMS), // e.g., '2025', '2026'

  // Department or field of study, optional but can be used for personalized content
  department: departmentEnum(UserColumn.DEPARTMENT), // e.g., "Science"

  // OAuth / Social login
  provider: authProviderEnum(UserColumn.PROVIDER)
    .default(AuthProvider.EMAIL)
    .notNull(),
  providerId: text(UserColumn.PROVIDER_ID), // Google ID, Apple ID, etc.

  // Preferred language for localization
  language: jsonb(UserColumn.LANGUAGE)
    .$type<LanguageOptions>()
    .default(DEFAULT_LANGUAGE),

  // Appearance settings stored as JSON (theme, font size, etc.)
  appearance: jsonb(UserColumn.APPEARANCE)
    .$type<Appearance>()
    .default(DEFAULT_APPEARANCE),

  notification: jsonb(UserColumn.NOTIFICATION)
    .$type<NotificationSettings>()
    .default(DEFAULT_NOTIFICATION),

  // Subscription status flag (denormalized for quick access)
  isSubscribed: boolean(UserColumn.IS_SUBSCRIBED).default(false).notNull(),

  // Activity tracking
  lastLoginAt: timestamp(UserColumn.LAST_LOGIN_AT, { withTimezone: true }),

  // Soft delete timestamp
  deletedAt: timestamp(UserColumn.DELETED_AT, { withTimezone: true }),

  // Timestamps
  createdAt: timestamp(UserColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(UserColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

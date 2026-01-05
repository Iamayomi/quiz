
import { AuthProvider, DepartmentType, PgEnumName, PgTableName, UserRole, UserStatus } from '@/common';
import { UserColumn } from '@/common/enums/user-column.enum';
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
export const userStatusEnum = pgEnum(PgEnumName.USER_STATUS, UserStatus);

// Enum for provider (Google, Apple etc.)
export const authProviderEnum = pgEnum(PgEnumName.AUTH_PROVIDER, AuthProvider);

export const departmentEnum = pgEnum(PgEnumName.DEPARTMENT, DepartmentType);

export const roleEnum = pgEnum(PgEnumName.ROLES, UserRole);



export const usersTable = pgTable(PgTableName.USERS, {
  // Core identity
  id: uuid(UserColumn.ID).primaryKey().defaultRandom(),
  email: text(UserColumn.EMAIL).notNull().unique(),
  fullName: text(UserColumn.FULL_NAME).notNull(),
  username: text(UserColumn.USERNAME).unique(), // optional unique username
  phone: text(UserColumn.PHONE).unique(),

  // Roles
  roles: roleEnum(UserColumn.ROLES).array().default([UserRole.USER, UserRole.STUDENT]).notNull(),

  // Avatar
  avatarUrl: text(UserColumn.AVATAR_URL).notNull(),

  // Password (null for social login)
  passwordHash: text(UserColumn.PASSWORD_HASH), // we store hash, never plain password

  // Verification & Status
  isEmailVerified: boolean(UserColumn.IS_EMAIL_VERIFIED).default(false).notNull(),
  status: userStatusEnum(UserColumn.STATUS).default(UserStatus.PENDING_VERIFICATION).notNull(),

  // Academic / App specific
  yearOfExams: text(UserColumn.YEAR_OF_EXAMS), // e.g., '2025', '2026'
  department: text(UserColumn.DEPARTMENT).notNull(), // e.g., "Science"

  // OAuth / Social login
  provider: authProviderEnum(UserColumn.PROVIDER).default(AuthProvider.EMAIL).notNull(),
  providerId: text(UserColumn.PROVIDER_ID), // Google ID, Apple ID, etc.

  // Subscription
  isPro: boolean(UserColumn.IS_PRO).default(false).notNull(),

  // Activity tracking
  lastLoginAt: timestamp(UserColumn.LAST_LOGIN_AT, { withTimezone: true }),

  // Timestamps
  createdAt: timestamp(UserColumn.CREATED_AT, { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp(UserColumn.UPDATED_AT, { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
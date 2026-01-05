import { pgTable, unique, uuid, text, boolean, integer, timestamp, varchar, serial, bigint, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const department = pgEnum("department", ['art', 'science', 'commercial'])
export const otp_status = pgEnum("otp_status", ['pending', 'verified', 'expired', 'failed'])
export const otp_type = pgEnum("otp_type", ['email_verification', 'password_reset', 'login'])
export const provider = pgEnum("provider", ['email', 'google', 'apple'])
export const roles = pgEnum("roles", ['user', 'student', 'admin'])
export const status = pgEnum("status", ['active', 'inactive', 'suspended', 'pending_verification', 'invited', 'password_set', 'deleted'])


export const users = pgTable("users", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	email: text().notNull(),
	full_name: text().notNull(),
	username: text(),
	phone: text(),
	roles: roles().array().default(["user", "student"]).notNull(),
	avatar_url: text().notNull(),
	password_hash: text(),
	is_email_verified: boolean().default(false).notNull(),
	status: status().default('pending_verification').notNull(),
	year_of_exams: integer(),
	department: text().notNull(),
	provider: provider().default('email').notNull(),
	provider_id: text(),
	is_pro: boolean().default(false).notNull(),
	last_login_at: timestamp({ withTimezone: true, mode: 'string' }),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("users_email_unique").on(table.email),
	unique("users_username_unique").on(table.username),
	unique("users_phone_unique").on(table.phone),
]);

export const otp_codes = pgTable("otp_codes", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	reference: varchar({ length: 64 }).notNull(),
	otp: varchar({ length: 10 }).notNull(),
	user_id: uuid().notNull(),
	email: varchar({ length: 255 }).notNull(),
	type: otp_type().default('email_verification').notNull(),
	status: otp_status().default('pending').notNull(),
	attempts: integer().default(0).notNull(),
	max_attempts: integer().default(3).notNull(),
	expires_at: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
	verified_at: timestamp({ withTimezone: true, mode: 'string' }),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const drizzle_migrations = pgTable("drizzle_migrations", {
	id: serial().primaryKey().notNull(),
	hash: text().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	created_at: bigint({ mode: "number" }),
});

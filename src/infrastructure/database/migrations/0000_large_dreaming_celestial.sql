CREATE TYPE "public"."provider" AS ENUM('email', 'google', 'apple');--> statement-breakpoint
CREATE TYPE "public"."department" AS ENUM('art', 'science', 'commercial');--> statement-breakpoint
CREATE TYPE "public"."roles" AS ENUM('user', 'student', 'admin');--> statement-breakpoint
CREATE TYPE "public"."status" AS ENUM('active', 'inactive', 'suspended', 'pending_verification', 'invited', 'password_set', 'deleted');--> statement-breakpoint
CREATE TYPE "public"."otp_status" AS ENUM('pending', 'verified', 'expired', 'failed');--> statement-breakpoint
CREATE TYPE "public"."otp_type" AS ENUM('email_verification', 'password_reset', 'login');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"full_name" text NOT NULL,
	"username" text,
	"phone" text,
	"roles" "roles"[] DEFAULT '{"user","student"}' NOT NULL,
	"avatar_url" text NOT NULL,
	"password_hash" text,
	"is_email_verified" boolean DEFAULT false NOT NULL,
	"status" "status" DEFAULT 'pending_verification' NOT NULL,
	"year_of_exams" text,
	"department" text NOT NULL,
	"provider" "provider" DEFAULT 'email' NOT NULL,
	"provider_id" text,
	"is_pro" boolean DEFAULT false NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_phone_unique" UNIQUE("phone")
);
--> statement-breakpoint
CREATE TABLE "otp_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" varchar(64) NOT NULL,
	"otp" varchar(10) NOT NULL,
	"user_id" uuid NOT NULL,
	"email" varchar(255) NOT NULL,
	"type" "otp_type" DEFAULT 'email_verification' NOT NULL,
	"status" "otp_status" DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer DEFAULT 3 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

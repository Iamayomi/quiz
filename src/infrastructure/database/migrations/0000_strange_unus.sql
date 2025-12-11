CREATE TYPE "public"."auth_provider" AS ENUM('EMAIL', 'GOOGLE', 'APPLE');--> statement-breakpoint
CREATE TYPE "public"."department" AS ENUM('ART', 'SCIENCE', 'COMMERCIAL');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('ACTIVE', 'SUSPENDED', 'DELETED');--> statement-breakpoint
CREATE TYPE "public"."otp_status" AS ENUM('PENDING', 'VERIFIED', 'EXPIRED', 'FAILED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."otp_type" AS ENUM('EMAIL_VERIFICATION', 'PASSWORD_RESET', 'LOGIN');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"full_name" text NOT NULL,
	"username" text,
	"phone" text,
	"avatar_url" text,
	"password_hash" text,
	"is_email_verified" boolean DEFAULT false NOT NULL,
	"status" "user_status" DEFAULT 'ACTIVE' NOT NULL,
	"year_of_exams" integer,
	"department" text NOT NULL,
	"provider" "auth_provider" DEFAULT 'EMAIL',
	"provider_id" text,
	"is_pro" boolean DEFAULT false NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "otp_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" varchar(64) NOT NULL,
	"otp" varchar(10) NOT NULL,
	"user_id" uuid NOT NULL,
	"email" varchar(255) NOT NULL,
	"type" "otp_type" DEFAULT 'EMAIL_VERIFICATION' NOT NULL,
	"status" "otp_status" DEFAULT 'PENDING' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer DEFAULT 3 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

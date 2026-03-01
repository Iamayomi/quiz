import { Inject, Injectable, Logger } from "@nestjs/common";
import { sql } from "drizzle-orm";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";

@Injectable()
export class DatabaseCleaner {
  private readonly logger = new Logger(DatabaseCleaner.name);

  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  /**
   * Clear all tables in the correct order
   * Respects foreign key constraints
   */
  async clearData(): Promise<void> {
    this.logger.log("🧹 Clearing tables...");

    try {
      await this.db.transaction(async tx => {
        // Disable foreign key checks temporarily (PostgreSQL)
        // Note: This requires superuser privileges, which might not be available in some environments (e.g., Neon)
        try {
          await tx.execute(sql`SET session_replication_role = replica;`);
        } catch (error) {
          this.logger.warn(
            `⚠ Could not set session_replication_role to replica: ${error instanceof Error ? error.message : String(error)}`
          );
        }

        const tablesToTruncate = [
          "leaderboard_entries",
          "leaderboards",
          "challenge_participants",
          "challenges",
          "user_tasks",
          "tasks",
          "badge_progress",
          "user_badges",
          "badges",
          "streak_logs",
          "user_streaks",
          "xp_transactions",
          "user_xp",
          "activity_events",
          "daily_metrics",
          "ai_feedback",
          "ai_assets",
          "ai_messages",
          "ai_sessions",
          "ai_kb_entries",
          "ai_kb_subjects",
          "ai_settings",
          "notifications",
          "notification_deduplication",
          "notification_templates",
          "user_notification_settings",
          "notification_preferences",
          "study_reminder_times",
          "subject_reminders",
          "payment_transactions",
          "comment_reactions",
          "post_reactions",
          "comments",
          "reports",
          "bookmarks",
          "thread_views",
          "posts",
          "threads",
          "categories",
          "subscription_benefits",
          "subscription_plans",
          "subscriptions",
          "user_answers",
          "exam_sessions",
          "data_usage_events",
          "question_options",
          "questions",
          "examinations",
          "subjects",
          "otp_codes",
          "users",
        ];

        for (const table of tablesToTruncate) {
          await tx.execute(
            sql.raw(`TRUNCATE TABLE "${table}" RESTART IDENTITY CASCADE;`)
          );
          this.logger.debug(`✓ Truncated ${table}`);
        }

        // Re-enable foreign key checks
        try {
          await tx.execute(sql`SET session_replication_role = DEFAULT;`);
        } catch (error) {
          this.logger.warn(
            `⚠ Could not reset session_replication_role: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      });

      this.logger.log("✅ Service catalog tables cleared successfully");
    } catch (error) {
      this.logger.error("❌ Failed to clear service catalog tables", error);
      throw error;
    }
  }

  /**
   * Verify that tables are empty after clearing
   */
  async verifyClear(): Promise<boolean> {
    const counts = await this.db.execute(sql`
     SELECT
       (SELECT COUNT(*) FROM "users") as users,
       (SELECT COUNT(*) FROM "otp_codes") as otp_codes,
       (SELECT COUNT(*) FROM "subjects") as subjects,
       (SELECT COUNT(*) FROM "examinations") as exams,
       (SELECT COUNT(*) FROM "questions") as questions,
       (SELECT COUNT(*) FROM "question_options") as question_options,
       (SELECT COUNT(*) FROM "exam_sessions") as exam_sessions,
       (SELECT COUNT(*) FROM "user_answers") as user_answers,
       (SELECT COUNT(*) FROM "data_usage_events") as data_usage_events,
       (SELECT COUNT(*) FROM "subscriptions") as subscriptions,
       (SELECT COUNT(*) FROM "subscription_plans") as subscription_plans,
       (SELECT COUNT(*) FROM "subscription_benefits") as subscription_benefits,
       (SELECT COUNT(*) FROM "payment_transactions") as payment_transactions,
       (SELECT COUNT(*) FROM "leaderboard_entries") as leaderboard_entries,
       (SELECT COUNT(*) FROM "leaderboards") as leaderboards,
       (SELECT COUNT(*) FROM "challenge_participants") as challenge_participants,
       (SELECT COUNT(*) FROM "challenges") as challenges,
       (SELECT COUNT(*) FROM "user_tasks") as user_tasks,
       (SELECT COUNT(*) FROM "tasks") as tasks,
       (SELECT COUNT(*) FROM "badge_progress") as badge_progress,
       (SELECT COUNT(*) FROM "user_badges") as user_badges,
       (SELECT COUNT(*) FROM "badges") as badges,
       (SELECT COUNT(*) FROM "streak_logs") as streak_logs,
       (SELECT COUNT(*) FROM "user_streaks") as user_streaks,
       (SELECT COUNT(*) FROM "xp_transactions") as xp_transactions,
       (SELECT COUNT(*) FROM "user_xp") as user_xp,
       (SELECT COUNT(*) FROM "activity_events") as activity_events,
       (SELECT COUNT(*) FROM "daily_metrics") as daily_metrics,
       (SELECT COUNT(*) FROM "ai_feedback") as ai_feedback,
       (SELECT COUNT(*) FROM "ai_assets") as ai_assets,
       (SELECT COUNT(*) FROM "ai_messages") as ai_messages,
       (SELECT COUNT(*) FROM "ai_sessions") as ai_sessions,
       (SELECT COUNT(*) FROM "ai_kb_entries") as ai_kb_entries,
       (SELECT COUNT(*) FROM "ai_kb_subjects") as ai_kb_subjects,
       (SELECT COUNT(*) FROM "ai_settings") as ai_settings,
       (SELECT COUNT(*) FROM "notifications") as notifications,
       (SELECT COUNT(*) FROM "notification_templates") as notification_templates,
       (SELECT COUNT(*) FROM "user_notification_settings") as user_notification_settings,
       (SELECT COUNT(*) FROM "notification_preferences") as notification_preferences,
       (SELECT COUNT(*) FROM "notification_deduplication") as notification_deduplication,
       (SELECT COUNT(*) FROM "study_reminder_times") as study_reminder_times,
       (SELECT COUNT(*) FROM "subject_reminders") as subject_reminders,
       (SELECT COUNT(*) FROM "comment_reactions") as comment_reactions,
       (SELECT COUNT(*) FROM "post_reactions") as post_reactions,
       (SELECT COUNT(*) FROM "comments") as comments,
       (SELECT COUNT(*) FROM "reports") as reports,
       (SELECT COUNT(*) FROM "bookmarks") as bookmarks,
       (SELECT COUNT(*) FROM "thread_views") as thread_views,
       (SELECT COUNT(*) FROM "posts") as posts,
       (SELECT COUNT(*) FROM "threads") as threads,
       (SELECT COUNT(*) FROM "categories") as categories
     `);

    const result = counts.rows[0] as Record<string, string>;
    const isEmpty =
      result.users === "0" &&
      result.otp_codes === "0" &&
      result.subjects === "0" &&
      result.exams === "0" &&
      result.questions === "0" &&
      result.question_options === "0" &&
      result.exam_sessions === "0" &&
      result.user_answers === "0" &&
      result.data_usage_events === "0" &&
      result.subscriptions === "0" &&
      result.subscription_plans === "0" &&
      result.subscription_benefits === "0" &&
      result.payment_transactions === "0" &&
      result.leaderboard_entries === "0" &&
      result.leaderboards === "0" &&
      result.challenge_participants === "0" &&
      result.challenges === "0" &&
      result.user_tasks === "0" &&
      result.tasks === "0" &&
      result.badge_progress === "0" &&
      result.user_badges === "0" &&
      result.badges === "0" &&
      result.streak_logs === "0" &&
      result.user_streaks === "0" &&
      result.xp_transactions === "0" &&
      result.user_xp === "0" &&
      result.activity_events === "0" &&
      result.daily_metrics === "0" &&
      result.ai_feedback === "0" &&
      result.ai_assets === "0" &&
      result.ai_messages === "0" &&
      result.ai_sessions === "0" &&
      result.ai_kb_entries === "0" &&
      result.ai_kb_subjects === "0" &&
      result.ai_settings === "0" &&
      result.notifications === "0" &&
      result.notification_templates === "0" &&
      result.user_notification_settings === "0" &&
      result.notification_preferences === "0" &&
      result.notification_deduplication === "0" &&
      result.study_reminder_times === "0" &&
      result.subject_reminders === "0" &&
      result.comment_reactions === "0" &&
      result.post_reactions === "0" &&
      result.comments === "0" &&
      result.reports === "0" &&
      result.bookmarks === "0" &&
      result.thread_views === "0" &&
      result.posts === "0" &&
      result.threads === "0" &&
      result.categories === "0";

    if (isEmpty) {
      this.logger.log("✅ Verification passed: All tables are empty");
    } else {
      this.logger.warn("⚠ Verification failed: Some tables still have data", {
        users: result.users,
        otp_codes: result.otp_codes,
        subjects: result.subjects,
        exams: result.exams,
        questions: result.questions,
        question_options: result.question_options,
        exam_sessions: result.exam_sessions,
        user_answers: result.user_answers,
        data_usage_events: result.data_usage_events,
        subscriptions: result.subscriptions,
        subscription_plans: result.subscription_plans,
        subscription_benefits: result.subscription_benefits,
        payment_transactions: result.payment_transactions,
        leaderboard_entries: result.leaderboard_entries,
        leaderboards: result.leaderboards,
        challenge_participants: result.challenge_participants,
        challenges: result.challenges,
        user_tasks: result.user_tasks,
        tasks: result.tasks,
        badge_progress: result.badge_progress,
        user_badges: result.user_badges,
        badges: result.badges,
        streak_logs: result.streak_logs,
        user_streaks: result.user_streaks,
        xp_transactions: result.xp_transactions,
        user_xp: result.user_xp,
        activity_events: result.activity_events,
        daily_metrics: result.daily_metrics,
        ai_feedback: result.ai_feedback,
        ai_assets: result.ai_assets,
        ai_messages: result.ai_messages,
        ai_sessions: result.ai_sessions,
        ai_kb_entries: result.ai_kb_entries,
        ai_kb_subjects: result.ai_kb_subjects,
        ai_settings: result.ai_settings,
        comment_reactions: result.comment_reactions,
        post_reactions: result.post_reactions,
        comments: result.comments,
        reports: result.reports,
        bookmarks: result.bookmarks,
        thread_views: result.thread_views,
        posts: result.posts,
        threads: result.threads,
        categories: result.categories,
      });
    }

    return isEmpty;
  }
}

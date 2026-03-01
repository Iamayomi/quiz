import { Inject, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DRIZZLE_DB, SeedingConfig } from "@/config";
import { sql } from "drizzle-orm";
import { DatabaseCleaner } from "./cleaners/database-cleaner";
import type { DrizzleDb } from "../database.types";
import {
  ExamRepository,
  QuestionOptionRepository,
  QuestionRepository,
  SubscriptionRepository,
  SubscriptionPlanRepository,
  SubscriptionBenefitRepository,
  UserRepository,
  SubjectRepository,
  ForumCategoryRepository,
  NotificationTemplateRepository,
  BadgeRepository,
  TaskRepository,
  ChallengeRepository,
  UserXpRepository,
  XpTransactionRepository,
  UserStreakRepository,
  StreakLogRepository,
  UserBadgeRepository,
  BadgeProgressRepository,
  UserTaskRepository,
  ChallengeParticipantRepository,
  LeaderboardRepository,
  LeaderboardEntryRepository,
  ActivityEventRepository,
  DailyMetricRepository,
} from "../repository";
import {
  EXAM_SEEDS,
  QUESTION_SEEDS,
  SUBJECT_SEEDS,
  SUBSCRIPTION_SEEDS,
  SUBSCRIPTION_PLAN_SEEDS,
  SUBSCRIPTION_BENEFIT_SEEDS,
  USER_SEEDS,
  FORUM_CATEGORY_SEEDS,
  BADGE_SEEDS,
  TASK_SEEDS,
  CHALLENGE_SEEDS,
  DAILY_METRIC_SEEDS,
  NOTIFICATION_TEMPLATE_SEEDS,
} from "./data";
import {
  ActivityEventType,
  AuthProvider,
  ExamStatus,
  LeaderboardPeriod,
  Role,
  SubscriptionPlan,
  SubscriptionStatus,
  XpSourceType,
  UserStatus,
} from "@/common";
import { Exam } from "../types/exams/exam.types";
import { ExamSeed } from "./data/exam.data";
import * as bcrypt from "bcryptjs";

/**
 * SeederService
 *
 * Main orchestrator for database seeding operations.
 * Coordinates clearing and seeding in the correct order to respect foreign key constraints.
 *
 * Configuration (via .env):
 * - AUTO_SEED=true - Automatically seed on application startup
 * - FORCE_RESEED=true - Always clear and reseed (even if data exists)
 *
 * Usage:
 * - await seederService.seed() - Clear and reseed entire database
 * - await seederService.seed(true) - Force reseed (always clear first)
 * - await seederService.seedCategories() - Seed only categories
 * - await seederService.clearAll() - Clear all data
 */
@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);
  private readonly seedingConfig: SeedingConfig;

  constructor(
    private readonly configService: ConfigService,
    @Inject(DRIZZLE_DB) private db: DrizzleDb,
    private readonly databaseCleaner: DatabaseCleaner,
    private readonly userRepository: UserRepository,
    private readonly subjectRepository: SubjectRepository,
    private readonly examRepository: ExamRepository,
    private readonly questionRepository: QuestionRepository,
    private readonly questionOptionRepository: QuestionOptionRepository,
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository,
    private readonly subscriptionBenefitRepository: SubscriptionBenefitRepository,
    private readonly forumCategoryRepository: ForumCategoryRepository,
    private readonly notificationTemplateRepository: NotificationTemplateRepository,
    private readonly badgeRepository: BadgeRepository,
    private readonly taskRepository: TaskRepository,
    private readonly challengeRepository: ChallengeRepository,
    private readonly userXpRepository: UserXpRepository,
    private readonly xpTransactionRepository: XpTransactionRepository,
    private readonly userStreakRepository: UserStreakRepository,
    private readonly streakLogRepository: StreakLogRepository,
    private readonly userBadgeRepository: UserBadgeRepository,
    private readonly badgeProgressRepository: BadgeProgressRepository,
    private readonly userTaskRepository: UserTaskRepository,
    private readonly challengeParticipantRepository: ChallengeParticipantRepository,
    private readonly leaderboardRepository: LeaderboardRepository,
    private readonly leaderboardEntryRepository: LeaderboardEntryRepository,
    private readonly activityEventRepository: ActivityEventRepository,
    private readonly dailyMetricRepository: DailyMetricRepository
  ) {
    this.seedingConfig = this.configService.get<SeedingConfig>("seeding") || {
      auto_seed: false,
      force_reseed: false,
    };
  }
  /**
   * Master seeding method - clears and reseeds entire service catalog
   *
   * @param forceReseed - Force clear and reseed even if data exists (overrides config)
   */
  async seed(forceReseed?: boolean): Promise<void> {
    this.logger.log("");
    this.logger.log("════════════════════════════════════════════════════════");
    this.logger.log("🌱 ELEVOT   SEEDING");
    this.logger.log("════════════════════════════════════════════════════════");
    this.logger.log("");

    const startTime = Date.now();
    const shouldForceReseed = forceReseed || this.seedingConfig.force_reseed;

    try {
      // Step 1: Check if data already exists
      const hasData = await this.hasExistingData();

      if (hasData && !shouldForceReseed) {
        this.logger.log("⚠️  Data already exists in database");
        this.logger.log("");
        this.logger.log("Options:");
        this.logger.log(
          "  1. Set FORCE_RESEED=true in .env to always clear and reseed"
        );
        this.logger.log("  2. Run with force flag: seederService.seed(true)");
        this.logger.log(
          "  3. Manually clear data first: seederService.clearAll()"
        );
        this.logger.log("");
        this.logger.log(
          "🛑 Seeding skipped - data exists and FORCE_RESEED=false"
        );
        this.logger.log("");
        return;
      }
      if (hasData && shouldForceReseed) {
        this.logger.log("⚡ FORCE_RESEED enabled - clearing existing data...");
        this.logger.log("");
      }

      // Step 2: Clear existing data (if any)
      await this.clearAll();

      // Step 3: Seed the database
      this.logger.log("🌱 Seeding database...");
      await this.seedUsers();
      await this.seedSubscriptionPlans();
      await this.seedSubscriptions();
      await this.seedSubjects();
      await this.seedNotificationCatalog();
      await this.seedForumCategories();
      await this.seedGameBadges();
      await this.seedGameTasks();
      await this.seedGameChallenges();
      await this.seedGameUserData();
      await this.seedGameLeaderboards();
      await this.seedGameDailyMetrics();
      const examsByTitle = await this.seedExams();
      await this.seedQuestions(examsByTitle);

      const endTime = Date.now();
      const duration = (endTime - startTime) / 1000;
      this.logger.log(
        `🌱 ELEVOT SEEDING COMPLETED IN ${duration.toFixed(2)} SECONDS`
      );
    } catch (error) {
      this.logger.error("Error during seeding:", error);
    }
  }

  /**
   * Clear all data
   */
  async clearAll(): Promise<void> {
    this.logger.log("🧹 Clearing existing data...");
    await this.databaseCleaner.clearData();
    await this.databaseCleaner.verifyClear();
    this.logger.log("");
  }

  /**
   * Seed users
   */
  async seedUsers(): Promise<void> {
    this.logger.log("📦 Step 1: Seeding Users...");

    const saltRounds =
      Number(this.configService.get("security.bcrypt.salt_rounds", 10)) || 10;
    const passwordCache = new Map<string, string>();

    for (const seed of USER_SEEDS) {
      let passwordHash: string | null = null;
      if (seed.password) {
        const cached = passwordCache.get(seed.password);
        if (cached) {
          passwordHash = cached;
        } else {
          passwordHash = await bcrypt.hash(seed.password, saltRounds);
          passwordCache.set(seed.password, passwordHash);
        }
      }

      const provider = seed.provider ?? AuthProvider.EMAIL;
      const isEmailVerified =
        seed.isEmailVerified ?? provider !== AuthProvider.EMAIL;

      await this.userRepository.create({
        email: seed.email,
        fullName: seed.fullName,
        username: seed.username ?? null,
        phone: seed.phone ?? null,
        roles: seed.roles ?? [Role.USER, Role.STUDENT],
        avatarUrl: seed.avatarUrl,
        passwordHash,
        isEmailVerified,
        status: seed.status ?? UserStatus.PENDING_VERIFICATION,
        yearOfExams: seed.yearOfExams ?? null,
        department: seed.department ?? null,
        provider,
        providerId: seed.providerId ?? null,
        lastLoginAt: seed.lastLoginAt ?? null,
      });
    }

    const counts = await this.db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "users") as users
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(`✅ Seeded ${result.users} users`);
    this.logger.log("");
  }

  /**
   * Seed subscription plans and benefits
   */
  async seedSubscriptionPlans(): Promise<void> {
    this.logger.log("📦 Step 2: Seeding Subscription Plans...");

    for (const seed of SUBSCRIPTION_PLAN_SEEDS) {
      await this.subscriptionPlanRepository.create({
        plan: seed.plan,
        name: seed.name,
        price: seed.price,
        currency: seed.currency ?? "NGN",
        billingCycleMonths: seed.billingCycleMonths,
        isPopular: seed.isPopular ?? false,
        savingsPercent: seed.savingsPercent ?? null,
        perks: seed.perks ?? [],
        isActive: seed.isActive ?? true,
      });
    }

    for (const benefit of SUBSCRIPTION_BENEFIT_SEEDS) {
      await this.subscriptionBenefitRepository.create({
        title: benefit.title,
        description: benefit.description,
        isActive: benefit.isActive ?? true,
        sortOrder: benefit.sortOrder ?? 0,
      });
    }

    const counts = await this.db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "subscription_plans") as subscription_plans,
        (SELECT COUNT(*) FROM "subscription_benefits") as subscription_benefits
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(
      `✅ Seeded ${result.subscription_plans} plans, ${result.subscription_benefits} benefits`
    );
    this.logger.log("");
  }

  /**
   * Seed subscriptions
   */
  async seedSubscriptions(): Promise<void> {
    this.logger.log("📦 Step 3: Seeding Subscriptions...");

    const planDurations: Record<SubscriptionPlan, number> = {
      [SubscriptionPlan.MONTHLY]: 1,
      [SubscriptionPlan.QUARTERLY]: 3,
      [SubscriptionPlan.YEARLY]: 12,
    };

    for (const seed of SUBSCRIPTION_SEEDS) {
      const user = await this.userRepository.findByEmail(seed.userEmail);
      if (!user) {
        this.logger.warn(
          `Skipping subscription seed; user not found: ${seed.userEmail}`
        );
        continue;
      }

      const startedAt = seed.startedAt ?? new Date();
      const duration = seed.durationMonths ?? planDurations[seed.plan] ?? 1;
      const endsAt =
        seed.endsAt ??
        new Date(new Date(startedAt).setMonth(startedAt.getMonth() + duration));

      const status = seed.status ?? SubscriptionStatus.ACTIVE;

      const created = await this.subscriptionRepository.create({
        userId: user.id,
        plan: seed.plan,
        status,
        amount: String(seed.amount),
        currency: seed.currency ?? "NGN",
        startedAt,
        endsAt,
        canceledAt: seed.canceledAt ?? null,
        provider: seed.provider ?? null,
        providerRef: seed.providerRef ?? null,
        metadata: seed.metadata ?? {},
      });

      if (
        created.status === SubscriptionStatus.ACTIVE &&
        (!created.endsAt || created.endsAt > new Date())
      ) {
        await this.userRepository.updateById(user.id, { is_subscribed: true });
      }
    }

    const counts = await this.db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "subscriptions") as subscriptions
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(`✅ Seeded ${result.subscriptions} subscriptions`);
    this.logger.log("");
  }

  /**
   * Seed subjects
   */
  async seedSubjects(): Promise<void> {
    this.logger.log("📦 Step 4: Seeding Subjects...");

    for (const seed_data of SUBJECT_SEEDS) {
      await this.subjectRepository.create({
        subjectName: seed_data.subjectName,
      });
    }

    const counts = await this.db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "subjects") as subjects
    `);

    const result = counts.rows[0] as Record<string, string>;

    this.logger.log(`✅ Seeded ${result.subjects} subjects`);
    this.logger.log("");
  }

  /**
   * Seed notification templates
   */
  async seedNotificationCatalog(): Promise<void> {
    this.logger.log("📦 Step 5: Seeding Notification Catalog...");

    const templates = NOTIFICATION_TEMPLATE_SEEDS.map(seed => ({
      eventKey: seed.event_key,
      channel: seed.channel,
      title: seed.title,
      subject: seed.subject,
      body: seed.body,
      ctaText: seed.ctaText,
      ctaUrl: seed.ctaUrl,
      variables: seed.variables ?? {},
    }));

    if (templates.length > 0) {
      await this.notificationTemplateRepository.createMany(templates);
    }

    const counts = await this.db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "notification_templates") as templates
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(`✅ Seeded ${result.templates} notification templates`);
    this.logger.log("");
  }

  /**
   * Seed forum categories
   */
  async seedForumCategories(): Promise<void> {
    this.logger.log("📦 Step 6: Seeding Forum Categories...");

    for (const seed of FORUM_CATEGORY_SEEDS) {
      await this.forumCategoryRepository.create({
        name: seed.name,
        description: seed.description ?? null,
        slug: seed.slug ?? this.slugify(seed.name),
      });
    }

    const counts = await this.db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "categories") as categories
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(`✅ Seeded ${result.categories} forum categories`);
    this.logger.log("");
  }

  /**
   * Seed game badges
   */
  async seedGameBadges(): Promise<void> {
    this.logger.log("📦 Step 7: Seeding Game Badges...");

    for (const seed of BADGE_SEEDS) {
      await this.badgeRepository.create({
        name: seed.name,
        description: seed.description ?? null,
        iconUrl: seed.iconUrl ?? null,
        rarity: seed.rarity,
        conditionType: seed.conditionType,
        conditionValue: seed.conditionValue,
        isActive: seed.isActive ?? true,
      });
    }

    const counts = await this.db.execute(sql`
      SELECT (SELECT COUNT(*) FROM "badges") as badges
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(`✅ Seeded ${result.badges} badges`);
    this.logger.log("");
  }

  /**
   * Seed game tasks
   */
  async seedGameTasks(): Promise<void> {
    this.logger.log("📦 Step 8: Seeding Game Tasks...");

    for (const seed of TASK_SEEDS) {
      await this.taskRepository.create({
        title: seed.title,
        taskType: seed.taskType,
        xpReward: seed.xpReward,
        isRepeatable: seed.isRepeatable ?? false,
        isActive: seed.isActive ?? true,
      });
    }

    const counts = await this.db.execute(sql`
      SELECT (SELECT COUNT(*) FROM "tasks") as tasks
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(`✅ Seeded ${result.tasks} tasks`);
    this.logger.log("");
  }

  /**
   * Seed game challenges
   */
  async seedGameChallenges(): Promise<void> {
    this.logger.log("📦 Step 9: Seeding Game Challenges...");

    const badges = await this.badgeRepository.findMany();
    const badgeByName = new Map(badges.map(b => [b.name, b]));

    for (const seed of CHALLENGE_SEEDS) {
      const badge = seed.badgeName
        ? badgeByName.get(seed.badgeName)
        : undefined;

      await this.challengeRepository.create({
        title: seed.title,
        description: seed.description ?? null,
        startDate: seed.startDate,
        endDate: seed.endDate,
        xpMultiplier: seed.xpMultiplier ?? 1,
        badgeId: badge?.id ?? null,
        isActive: seed.isActive ?? true,
      });
    }

    const counts = await this.db.execute(sql`
      SELECT (SELECT COUNT(*) FROM "challenges") as challenges
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(`✅ Seeded ${result.challenges} challenges`);
    this.logger.log("");
  }

  /**
   * Seed user gamification data
   */
  async seedGameUserData(): Promise<void> {
    this.logger.log("📦 Step 10: Seeding User Game Data...");

    const users = await this.userRepository.findMany();
    const tasks = await this.taskRepository.findMany();
    const badges = await this.badgeRepository.findMany();
    const challenges = await this.challengeRepository.findMany();

    const seedUsers = users.slice(0, 5);
    const task = tasks[0];
    const badge = badges[0];
    const challenge = challenges[0];

    for (const [index, user] of seedUsers.entries()) {
      const taskXp = task ? task.xpReward : 20;
      const badgeXp = badge ? 50 : 0;
      const totalXp = taskXp + badgeXp + index * 10;
      const level = Math.floor(totalXp / 100) + 1;

      await this.userXpRepository.create({
        userId: user.id,
        totalXp,
        level,
      });

      await this.userStreakRepository.create({
        userId: user.id,
        currentStreak: index + 1,
        longestStreak: index + 1,
        lastActivityDate: new Date().toISOString().slice(0, 10),
        isActive: true,
      });

      if (task) {
        await this.userTaskRepository.create({
          userId: user.id,
          taskId: task.id,
          completed: true,
          completedAt: new Date(),
        });

        await this.xpTransactionRepository.create({
          userId: user.id,
          sourceType: XpSourceType.TASK,
          sourceId: task.id,
          xpAmount: task.xpReward,
        });
      }

      if (badge) {
        await this.userBadgeRepository.create({
          userId: user.id,
          badgeId: badge.id,
          earnedAt: new Date(),
        });

        await this.badgeProgressRepository.create({
          userId: user.id,
          badgeId: badge.id,
          progressValue: badge.conditionValue,
          completed: true,
        });

        await this.xpTransactionRepository.create({
          userId: user.id,
          sourceType: XpSourceType.BADGE,
          sourceId: badge.id,
          xpAmount: 50,
        });
      }

      if (challenge) {
        await this.challengeParticipantRepository.create({
          userId: user.id,
          challengeId: challenge.id,
          joinedAt: new Date(),
        });
      }

      await this.activityEventRepository.create({
        userId: user.id,
        eventType: ActivityEventType.TASK_COMPLETED,
        metadata: { task_id: task?.id ?? null },
      });
    }

    this.logger.log(`✅ Seeded game data for ${seedUsers.length} users`);
    this.logger.log("");
  }

  /**
   * Seed leaderboards
   */
  async seedGameLeaderboards(): Promise<void> {
    this.logger.log("📦 Step 11: Seeding Leaderboards...");

    const leaderboard = await this.leaderboardRepository.create({
      period: LeaderboardPeriod.ALL_TIME,
      generatedAt: new Date(),
    });

    const rows = await this.db.execute(sql`
      SELECT user_id, total_xp
      FROM "user_xp"
      ORDER BY total_xp DESC, user_id ASC
      LIMIT 50
    `);

    const entries = rows.rows.map((row, index) => ({
      leaderboardId: leaderboard.id,
      userId: String((row as any).user_id),
      rank: index + 1,
      xp: Number((row as any).total_xp ?? 0),
    }));

    if (entries.length > 0) {
      await this.leaderboardEntryRepository.createMany(entries as any);
    }

    this.logger.log(`✅ Seeded leaderboard with ${entries.length} entries`);
    this.logger.log("");
  }

  /**
   * Seed daily metrics
   */
  async seedGameDailyMetrics(): Promise<void> {
    this.logger.log("📦 Step 12: Seeding Daily Metrics...");

    for (const seed of DAILY_METRIC_SEEDS) {
      await this.dailyMetricRepository.create({
        date: seed.date,
        activeUsers: seed.activeUsers,
        xpDistributed: seed.xpDistributed,
        badgesAwarded: seed.badgesAwarded,
        engagementRate: seed.engagementRate,
      });
    }

    const counts = await this.db.execute(sql`
      SELECT (SELECT COUNT(*) FROM "daily_metrics") as metrics
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(`✅ Seeded ${result.metrics} daily metrics`);
    this.logger.log("");
  }

  /**
   * Seed exams
   */
  async seedExams(): Promise<Map<string, Exam>> {
    this.logger.log("📦 Step 13: Seeding Exams...");

    const questionsByExamTitle = QUESTION_SEEDS.reduce(
      (acc: Record<string, number>, seed) => {
        acc[seed.examTitle] = (acc[seed.examTitle] || 0) + 1;
        return acc;
      },
      {}
    );

    const examsByTitle = new Map<string, Exam>();

    for (const seed of EXAM_SEEDS) {
      const subject = await this.subjectRepository.findByName(seed.subjectName);
      if (!subject) {
        throw new Error(
          `Subject "${seed.subjectName}" not found for exam seed "${seed.title}"`
        );
      }

      const derivedTotalQuestions =
        seed.totalQuestions ?? questionsByExamTitle[seed.title] ?? 0;

      const status = seed.status ?? ExamStatus.DRAFT;
      const releaseDate = this.resolveReleaseDate(seed, status);

      const created = await this.examRepository.createExam({
        title: seed.title,
        description: seed.description,
        examType: seed.examType,
        subjectId: subject.id!,
        totalQuestions: derivedTotalQuestions,
        durationMinutes: seed.durationMinutes,
        releaseDate,
        examTags: seed.examTags,
        totalMark: seed.totalMark ?? derivedTotalQuestions,
        examBoard: seed.examBoard,
        examDifficulty: seed.examDifficulty,
        passPercentage: seed.passPercentage,
        examAudience: seed.examAudience,
        status,
      });

      examsByTitle.set(created.title, created);
    }

    const counts = await this.db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "examinations") as exams
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(`✅ Seeded ${result.exams} exams`);
    this.logger.log("");

    return examsByTitle;
  }

  /**
   * Seed questions and options
   */
  async seedQuestions(examsByTitle: Map<string, Exam>): Promise<void> {
    this.logger.log("📦 Step 14: Seeding Questions...");

    for (const seed of QUESTION_SEEDS) {
      const exam =
        examsByTitle.get(seed.examTitle) ||
        (await this.examRepository.findByTitle(seed.examTitle));
      if (!exam) {
        throw new Error(`Exam "${seed.examTitle}" not found for question seed`);
      }

      let subjectId = exam.subjectId ?? undefined;
      if (seed.subjectName) {
        const subject = await this.subjectRepository.findByName(
          seed.subjectName
        );
        if (!subject) {
          throw new Error(
            `Subject "${seed.subjectName}" not found for question seed`
          );
        }
        subjectId = subject.id;
      }

      const question = await this.questionRepository.create({
        examId: exam.id,
        subjectId,
        content: seed.content,
        question_type: seed.question_type,
        meta: seed.meta ?? {},
      });

      if (seed.options && seed.options.length > 0) {
        const options = seed.options.map(option => ({
          questionId: question.id,
          content: option.content,
          isCorrect: option.is_correct ?? false,
        }));
        await this.questionOptionRepository.createMany(options);
      }
    }

    const counts = await this.db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "questions") as questions,
        (SELECT COUNT(*) FROM "question_options") as question_options
    `);

    const result = counts.rows[0] as Record<string, string>;
    this.logger.log(
      `✅ Seeded ${result.questions} questions and ${result.question_options} options`
    );
    this.logger.log("");
  }

  private resolveReleaseDate(
    seed: ExamSeed,
    status: ExamStatus
  ): Date | undefined {
    if (seed.releaseDate) return seed.releaseDate;
    if (status === ExamStatus.SCHEDULED) {
      const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
      return new Date(Date.now() + oneWeekMs);
    }
    return undefined;
  }

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  private async hasExistingData(): Promise<boolean> {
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
        (SELECT COUNT(*) FROM "ai_sessions") as ai_sessions,
        (SELECT COUNT(*) FROM "ai_messages") as ai_messages,
        (SELECT COUNT(*) FROM "ai_assets") as ai_assets,
        (SELECT COUNT(*) FROM "ai_feedback") as ai_feedback,
        (SELECT COUNT(*) FROM "ai_settings") as ai_settings,
        (SELECT COUNT(*) FROM "ai_kb_subjects") as ai_kb_subjects,
        (SELECT COUNT(*) FROM "ai_kb_entries") as ai_kb_entries,
        (SELECT COUNT(*) FROM "notification_templates") as notification_templates,
        (SELECT COUNT(*) FROM "notifications") as notifications,
        (SELECT COUNT(*) FROM "notification_preferences") as notification_preferences,
        (SELECT COUNT(*) FROM "user_notification_settings") as user_notification_settings,
        (SELECT COUNT(*) FROM "notification_deduplication") as notification_deduplication,
        (SELECT COUNT(*) FROM "study_reminder_times") as study_reminder_times,
        (SELECT COUNT(*) FROM "subject_reminders") as subject_reminders,
        (SELECT COUNT(*) FROM "categories") as categories
    `);

    const result = counts.rows[0] as Record<string, string>;
    return (
      parseInt(result.users) > 0 ||
      parseInt(result.otp_codes) > 0 ||
      parseInt(result.subjects) > 0 ||
      parseInt(result.exams) > 0 ||
      parseInt(result.questions) > 0 ||
      parseInt(result.question_options) > 0 ||
      parseInt(result.exam_sessions) > 0 ||
      parseInt(result.user_answers) > 0 ||
      parseInt(result.data_usage_events) > 0 ||
      parseInt(result.subscriptions) > 0 ||
      parseInt(result.subscription_plans) > 0 ||
      parseInt(result.subscription_benefits) > 0 ||
      parseInt(result.payment_transactions) > 0 ||
      parseInt(result.ai_sessions) > 0 ||
      parseInt(result.ai_messages) > 0 ||
      parseInt(result.ai_assets) > 0 ||
      parseInt(result.ai_feedback) > 0 ||
      parseInt(result.ai_settings) > 0 ||
      parseInt(result.ai_kb_subjects) > 0 ||
      parseInt(result.ai_kb_entries) > 0 ||
      parseInt(result.notification_templates) > 0 ||
      parseInt(result.notifications) > 0 ||
      parseInt(result.notification_preferences) > 0 ||
      parseInt(result.user_notification_settings) > 0 ||
      parseInt(result.notification_deduplication) > 0 ||
      parseInt(result.study_reminder_times) > 0 ||
      parseInt(result.subject_reminders) > 0 ||
      parseInt(result.categories) > 0
    );
  }
}

import { Module } from "@nestjs/common";
import { InfrastructureModule } from "../infrastructure/infrastructure.module";

// Import all domain modules
import { AuthModule } from "./auth/auth.module";
import { HealthModule } from "./health/health.module";
import { OtpModule } from "./otp/otp.module";
import { UserModule } from "./user/user.module";
import { SubjectModule } from "./subject/subject.module";
import { ExamsModule } from "./exams/exams.module";
import { QuestionsModule } from "./questions/questions.module";
import { ExamSessionsModule } from "./exam-sessions/exam-sessions.module";
import { UserAnswersModule } from "./user-answers/user-answers.module";
import { DataUsageModule } from "./data-usage/data-usage.module";
import { SubscriptionModule } from "./subscription/subscription.module";
import { PaymentModule } from "./payment/payment.module";
import { AsistantModule } from "./asistant/asistant.module";
import { ForumBookmarkModule } from "./forum-bookmark/forum-bookmark.module";
import { ForumThreadsModule } from "./forum-threads/forum-threads.module";
import { ForumReactionsModule } from "./forum-reactions/forum-reactions.module";
import { ForumReportsModule } from "./forum-reports/forum-reports.module";
import { ForumPostModule } from "./forum-post/forum-post.module";
import { ForumStatsModule } from "./forum-stats/forum-stats.module";
import { ForumCommentsModule } from "./forum-comments/forum-comments.module";
import { ForumCategoriesModule } from "./forum-categories/forum-categories.module";
import { NotificationModule } from "./notification/notification.module";
import { GameXpModule } from "./game-xp/game-xp.module";
import { GameTasksModule } from "./game-tasks/game-tasks.module";
import { GameBadgeModule } from "./game-badge/game-badge.module";
import { GameProfileModule } from "./game-profile/game-profile.module";
import { GameChallengesModule } from "./game-challenges/game-challenges.module";
import { GameLeaderboardModule } from "./game-leaderboard/game-leaderboard.module";
import { GameActivityModule } from "./game-activity/game-activity.module";
@Module({
  imports: [
    InfrastructureModule,
    AuthModule,
    UserModule,
    OtpModule,
    HealthModule,
    ExamsModule,
    SubjectModule,
    QuestionsModule,
    ExamSessionsModule,
    GameXpModule,
    GameBadgeModule,
    GameTasksModule,
    GameProfileModule,
    GameChallengesModule,
    GameLeaderboardModule,
    GameActivityModule,
    UserAnswersModule,
    DataUsageModule,
    SubscriptionModule,
    PaymentModule,
    AsistantModule,
    ForumBookmarkModule,
    ForumThreadsModule,
    ForumReactionsModule,
    ForumReportsModule,
    ForumPostModule,
    ForumStatsModule,
    ForumCommentsModule,
    ForumCategoriesModule,
    NotificationModule,
  ],
  exports: [
    // Export individual modules
    AuthModule,
    UserModule,
    OtpModule,
    ExamsModule,
    HealthModule,
    SubjectModule,
    QuestionsModule,
    ExamSessionsModule,
    UserAnswersModule,
    DataUsageModule,
    SubscriptionModule,
    PaymentModule,
    AsistantModule,
    GameXpModule,
    GameBadgeModule,
    GameTasksModule,
    GameProfileModule,
    GameChallengesModule,
    GameLeaderboardModule,
    GameActivityModule,
    ForumBookmarkModule,
    ForumThreadsModule,
    ForumReactionsModule,
    ForumReportsModule,
    ForumPostModule,
    ForumStatsModule,
    ForumCommentsModule,
    ForumCategoriesModule,
    NotificationModule,
  ],
})
export class DomainModule {}

import { Module } from "@nestjs/common";
import { AuthController } from "./auth/controller/auth.controller";
import { HealthController } from "./health";
import { DomainModule } from "@/domain/domain.module";
import { HealthModule } from "@/domain/health/health.module";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";
import { UserController } from "./user/controller/user.controller";
import { AdminController } from "./admin/controllers/admin.controller";
import { SubjectController } from "./subject/controller/subject.controller";
import { ExamsController } from "./exams/controllers/exams.controllers";
import { QuestionsController } from "./questions/controllers/questions.controller";
import { ExamSessionsController } from "./exam-sessions/controllers/exam-sessions.controller";
import { UserAnswersController } from "./user-answers/controllers/user-answers.controller";
import { AdminUserAnswersController } from "./user-answers/controllers/admin-user-answers.controller";
import { DataUsageController } from "./data-usage/controllers/data-usage.controller";
import { SubscriptionController } from "./subscription/controllers/subscription.controller";
import { PaymentWebhookController } from "./payment/controllers/payment-webhook.controller";
import { AdminSubscriptionPlansController } from "./subscription/controllers/admin-subscription-plans.controller";
import { AdminPaymentController } from "./payment/controllers/admin-payment.controller";
import { ForumBookmarksController } from "./forum/controllers/forum-bookmarks.controller";
import { ForumCategoriesController } from "./forum/controllers/forum-categories.controller";
import { ForumCommentsController } from "./forum/controllers/forum-comments.controller";
import { ForumDashboardController } from "./forum/controllers/forum-dashboard.controller";
import { ForumPostsController } from "./forum/controllers/forum-posts.controller";
import { ForumReactionsController } from "./forum/controllers/forum-reactions.controller";
import { ForumReportsController } from "./forum/controllers/forum-reports.controller";
import { ForumThreadsController } from "./forum/controllers/forum-threads.controller";
import { GameController } from "./game/controllers/game.controller";
import { AdminGameController } from "./game/controllers/admin-game.controller";
import { AsistantController } from "./asistant/controllers/asistant.controller";
import { AdminAsistantController } from "./asistant/controllers/admin-asistant.controller";
import { AdminNotificationController } from "./notification/controllers/admin-notification.controller";

/**
 * Presentation Module
 * Contains HTTP controllers
 */
@Module({
  imports: [DomainModule, HealthModule, InfrastructureModule],
  controllers: [
    AuthController,
    UserController,
    AdminController,
    ExamsController,
    QuestionsController,
    SubjectController,
    ExamSessionsController,
    UserAnswersController,
    AdminUserAnswersController,
    DataUsageController,
    SubscriptionController,
    AdminSubscriptionPlansController,
    PaymentWebhookController,
    AdminPaymentController,
    ForumCategoriesController,
    ForumDashboardController,
    ForumThreadsController,
    ForumPostsController,
    ForumCommentsController,
    ForumReactionsController,
    ForumBookmarksController,
    ForumReportsController,
    GameController,
    AdminGameController,
    AsistantController,
    AdminAsistantController,
    AdminNotificationController,
    HealthController,
  ],
  exports: [],
})
export class PresentationModule { }

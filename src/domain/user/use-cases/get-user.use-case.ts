import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "../../../common/logging/structured-logger";
import {
  PaymentTransactionRepository,
  ExamSessionRepository,
  SubscriptionRepository,
  UserRepository,
} from "@/infrastructure";
import { GetDataUsageSummaryUseCase } from "@/domain/data-usage/use-cases";
import { SubscriptionStatus } from "@/common";
import { GetUserDto } from "@/presentation/user/dto";
import { GetUserResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Get User Use Case
 * Handles retrieving user profile information
 */
@Injectable()
export class GetUserUseCase {
  private readonly logger = new StructuredLogger(GetUserUseCase.name);

  constructor(
    private userRepository: UserRepository,
    private subscriptionRepository: SubscriptionRepository,
    private examSessionRepository: ExamSessionRepository,
    private readonly getDataUsageSummaryUseCase: GetDataUsageSummaryUseCase,
    private readonly paymentTransactionRepository: PaymentTransactionRepository
  ) {}

  async execute(payload: GetUserDto): Promise<GetUserResponse> {
    try {
      this.logger.info("Processing get user request", {
        userId: payload.user_id,
      });

      if (!payload.user_id) {
        this.logger.warn("Missing user_id for fetching user profile", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<GetUserResponse>(
          createRequiredError("user_id")
        );
      }

      // Find user by ID
      const user = await this.userRepository.findById(payload.user_id);

      if (!user) {
        this.logger.warn("Get user attempted for non-existent user", {
          userId: payload.user_id,
        });
        return ResponseBuilder.error<GetUserResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      this.logger.info("User profile retrieved successfully", {
        userId: user.id,
      });

      let isSubscribed = Boolean(user.isSubscribed);
      const activeSubscription =
        await this.subscriptionRepository.findActiveByUserId(user.id!);

      if (activeSubscription) {
        if (
          activeSubscription.endsAt &&
          activeSubscription.endsAt <= new Date()
        ) {
          await this.subscriptionRepository.updateById(activeSubscription.id!, {
            status: SubscriptionStatus.EXPIRED,
          });
          if (isSubscribed) {
            await this.userRepository.updateById(user.id!, {
              is_subscribed: false,
            });
            isSubscribed = false;
          }
        } else if (!isSubscribed) {
          await this.userRepository.updateById(user.id!, {
            is_subscribed: true,
          });
          isSubscribed = true;
        }
      } else if (isSubscribed) {
        await this.userRepository.updateById(user.id!, {
          is_subscribed: false,
        });
        isSubscribed = false;
      }

      const [progress, dataUsageResult, transactionHistory] = await Promise.all(
        [
          this.buildProgressStats(user.id!),
          this.getDataUsageSummaryUseCase.execute({ user_id: user.id! }),
          this.paymentTransactionRepository.listByUserId(user.id!, 20),
        ]
      );

      if ((dataUsageResult as any)?.code) {
        return dataUsageResult as any;
      }

      const dataUsage = (dataUsageResult as any)?.data ?? dataUsageResult;

      return ResponseBuilder.success<GetUserResponse>(
        {
          user: user.toJSON(),
          is_subscribed: isSubscribed,
          progress,
          data_usage: dataUsage,
          transaction_history: transactionHistory.map(item => item.toJSON()),
        },
        "User profile retrieved successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Error processing get user request",
        error instanceof Error ? error : new Error(String(error))
      );

      return ResponseBuilder.error<GetUserResponse>(
        createInternalError("INTERNAL_ERROR")
      );
    }
  }

  private async buildProgressStats(userId: string) {
    const [performance, activityDays, subjectOverview] = await Promise.all([
      this.examSessionRepository.getUserPerformanceStats(userId),
      this.examSessionRepository.getUserActivityDays(userId, 90),
      this.examSessionRepository.getUserSubjectOverview(userId),
    ]);

    const studyStreak = this.calculateStreak(activityDays);

    return {
      tests_taken: performance.tests_taken,
      avg_score_percent: performance.avg_score_percent,
      study_streak_days: studyStreak,
      forum_posts: 0,
      overall_progress_percent: performance.overall_progress_percent,
      subject_overview: subjectOverview,
    };
  }

  private calculateStreak(days: string[]): number {
    if (!days.length) return 0;

    let streak = 1;
    let prev = new Date(days[0]);

    for (let i = 1; i < days.length; i += 1) {
      const current = new Date(days[i]);
      const diffMs = prev.getTime() - current.getTime();
      const diffDays = Math.round(diffMs / 86400000);

      if (diffDays === 1) {
        streak += 1;
        prev = current;
      } else {
        break;
      }
    }

    return streak;
  }
}

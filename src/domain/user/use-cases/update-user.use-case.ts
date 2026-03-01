import { Injectable } from "@nestjs/common";
import {
  ExamSessionRepository,
  SubscriptionRepository,
  UserRepository,
} from "@/infrastructure";
import { UpdateUserDto } from "@/presentation/user/dto";
import {
  Appearance,
  DEFAULT_APPEARANCE,
  resolveLanguageOptions,
  StructuredLogger,
  SubscriptionStatus,
} from "@/common";
import { UpdateUserResponse, UserProps } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Update User Profile Use Case
 * Updates authenticated user's profile information
 */

@Injectable()
export class UpdateUserUseCase {
  private readonly logger = new StructuredLogger(UpdateUserUseCase.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly examSessionRepository: ExamSessionRepository
  ) { }

  async execute(payload: UpdateUserDto): Promise<UpdateUserResponse> {
    try {
      this.logger.info("User profile update requested", {
        userId: payload.user_id,
        email: payload.email,
        fullName: payload.full_name,
        phone: payload.phone,
        username: payload.username,
      });

      if (!payload.user_id) {
        this.logger.warn("Missing user_id for profile update", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<UpdateUserResponse>(
          createRequiredError("user_id")
        );
      }

      const user = await this.userRepository.findById(payload.user_id);

      if (!user) {
        this.logger.warn("User profile update failed: user not found", {
          userId: payload.user_id,
        });
        return ResponseBuilder.error<UpdateUserResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      const {
        // user_id: user_id,
        appearance: appearancePayload,
        language,
        ...rest
      } = payload;

      if (
        !Object.keys(rest).length &&
        appearancePayload === undefined &&
        language === undefined
      ) {
        return ResponseBuilder.error<UpdateUserResponse>(
          createBadRequestError("No fields provided for update", "payload")
        );
      }

      const appearance = appearancePayload
        ? this.mergeAppearance(
            user.appearance ?? DEFAULT_APPEARANCE,
            appearancePayload as Partial<Appearance> & {
              display_options?: Partial<Appearance["display_options"]>;
            }
          )
        : undefined;

      const updatePayload: Partial<UserProps> = {
        ...(rest as Partial<UserProps>),
        ...(appearance ? { appearance } : {}),
        ...(language !== undefined
          ? { language: resolveLanguageOptions(language) }
          : {}),
      };

      const updatedUser = await this.userRepository.updateUserDetails(
        payload.user_id,
        updatePayload
      );

      this.logger.info("User profile updated successfully", {
        userId: payload.user_id,
        email: payload.email,
        fullName: payload.full_name,
        phone: payload.phone,
        username: payload.username,
      });

      let isSubscribed = Boolean(updatedUser.isSubscribed);
      const activeSubscription =
        await this.subscriptionRepository.findActiveByUserId(updatedUser.id!);
      if (activeSubscription) {
        if (
          activeSubscription.endsAt &&
          activeSubscription.endsAt <= new Date()
        ) {
          await this.subscriptionRepository.updateById(activeSubscription.id!, {
            status: SubscriptionStatus.EXPIRED,
          });
          if (isSubscribed) {
            await this.userRepository.updateById(updatedUser.id!, {
              is_subscribed: false,
            });
            isSubscribed = false;
          }
        } else if (!isSubscribed) {
          await this.userRepository.updateById(updatedUser.id!, {
            is_subscribed: true,
          });
          isSubscribed = true;
        }
      } else if (isSubscribed) {
        await this.userRepository.updateById(updatedUser.id!, {
          is_subscribed: false,
        });
        isSubscribed = false;
      }

      return ResponseBuilder.success<UpdateUserResponse>(
        {
          success: true,
          updated_at: new Date(),
          user: updatedUser.toJSON(),
          is_subscribed: isSubscribed,
          progress: await this.buildProgressStats(updatedUser.id!),
        },
        "User profile updated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to update user profile",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UpdateUserResponse>(
        createInternalError("Failed to update user profile")
      );
    }
  }

  private mergeAppearance(
    current: Appearance | null | undefined,
    updates: Partial<Appearance> & {
      display_options?: Partial<Appearance["display_options"]>;
    }
  ): Appearance {
    const base = current ?? DEFAULT_APPEARANCE;

    return {
      theme: updates.theme ?? base.theme,
      fontSize: updates.fontSize ?? base.fontSize,
      colorScheme: updates.colorScheme ?? base.colorScheme,
      display_options: {
        show_subject_icons:
          updates.display_options?.show_subject_icons ??
          base.display_options.show_subject_icons,
        show_progress_charts:
          updates.display_options?.show_progress_charts ??
          base.display_options.show_progress_charts,
        show_notifications_badges:
          updates.display_options?.show_notifications_badges ??
          base.display_options.show_notifications_badges,
      },
    };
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

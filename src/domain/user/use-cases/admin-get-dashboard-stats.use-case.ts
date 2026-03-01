import { Injectable } from "@nestjs/common";
import {
  createInternalError,
  ResponseBuilder,
  StructuredLogger,
} from "@/common";
import {
  ExamRepository,
  ExamSessionRepository,
  SubscriptionRepository,
  UserRepository,
} from "@/infrastructure";
import { AdminDashboardStatsResponse } from "../interfaces";

/**
 * Admin Dashboard Stats Use Case
 * Aggregates counts for the admin dashboard overview.
 */
@Injectable()
export class AdminGetDashboardStatsUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetDashboardStatsUseCase.name
  );

  constructor(
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly userRepository: UserRepository,
    private readonly examSessionRepository: ExamSessionRepository,
    private readonly examRepository: ExamRepository
  ) {}

  async execute(): Promise<AdminDashboardStatsResponse> {
    try {
      this.logger.info("Processing admin dashboard stats request");

      const [totalStudents, activeSubscriptions, examsTaken, examsCreated] =
        await Promise.all([
          this.userRepository.countStudents(),
          this.subscriptionRepository.countActive(),
          this.examSessionRepository.countCompleted(),
          this.examRepository.count(),
        ]);

      this.logger.info("Admin dashboard stats fetched successfully", {
        totalStudents,
        activeSubscriptions,
        examsTaken,
        examsCreated,
      });
      return ResponseBuilder.success<AdminDashboardStatsResponse>(
        {
          total_students: totalStudents,
          active_subscriptions: activeSubscriptions,
          exams_taken: examsTaken,
          exams_created: examsCreated,
        },
        "Admin dashboard stats fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Error processing admin dashboard stats request",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminDashboardStatsResponse>(
        createInternalError("Failed to fetch admin dashboard stats")
      );
    }
  }
}

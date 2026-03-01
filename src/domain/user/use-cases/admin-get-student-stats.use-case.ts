import { Injectable, InternalServerErrorException } from "@nestjs/common";
import {
  createInternalError,
  ResponseBuilder,
  StructuredLogger,
  UserStatus,
} from "@/common";
import { UserRepository } from "@/infrastructure";
import { StudentDashboardStatsResponse } from "../interfaces";

/**
 * Admin Student Dashboard Stats Use Case
 * Aggregates student-related counts for the student dashboard.
 */
@Injectable()
export class AdminGetStudentDashboardUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetStudentDashboardUseCase.name
  );

  constructor(private readonly userRepository: UserRepository) {}

  async execute(): Promise<StudentDashboardStatsResponse> {
    try {
      this.logger.info("Processing student dashboard stats request");

      const [totalStudents, activeStudents, premiumUsers, suspendedStudents] =
        await Promise.all([
          this.userRepository.countStudents(),
          this.userRepository.countStudentsByStatus(UserStatus.ACTIVE),
          this.userRepository.countPremiumStudents(),
          this.userRepository.countStudentsByStatus(UserStatus.SUSPENDED),
        ]);

      this.logger.info("Student dashboard stats fetched successfully", {
        totalStudents,
        activeStudents,
        premiumUsers,
        suspendedStudents,
      });

      return ResponseBuilder.success<StudentDashboardStatsResponse>(
        {
          total_students: totalStudents,
          active_students: activeStudents,
          premium_users: premiumUsers,
          suspended_students: suspendedStudents,
        },
        "Student dashboard stats fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Error processing student dashboard stats request",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<StudentDashboardStatsResponse>(
        createInternalError("Failed to fetch student dashboard stats")
      );
    }
  }
}

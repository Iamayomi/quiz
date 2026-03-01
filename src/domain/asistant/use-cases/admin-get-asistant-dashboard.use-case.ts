import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";
import {
  AsistantFeedbackRepository,
  AsistantKbEntryRepository,
  AsistantKbSubjectRepository,
  AsistantMessageRepository,
} from "@/infrastructure";
import { AdminAsistantDashboardResponse } from "../interfaces";
import { createInternalError, ResponseBuilder } from "@/common";

@Injectable()
export class AdminGetAsistantDashboardUseCase {
  private readonly logger = new StructuredLogger(
    AdminGetAsistantDashboardUseCase.name
  );

  constructor(
    private readonly asistantMessageRepository: AsistantMessageRepository,
    private readonly asistantFeedbackRepository: AsistantFeedbackRepository,
    private readonly asistantKbSubjectRepository: AsistantKbSubjectRepository,
    private readonly asistantKbEntryRepository: AsistantKbEntryRepository
  ) {}

  async execute(): Promise<AdminAsistantDashboardResponse> {
    try {
      this.logger.debug("Executing Admin Get Asistant Dashboard");

      const now = new Date();
      const todayStart = this.startOfDay(now);
      const tomorrowStart = this.addDays(todayStart, 1);
      const weekStart = this.addDays(todayStart, -7);

      const [
        questionsToday,
        avgResponseTime,
        feedbackTotal,
        feedbackPositive,
        knowledgeBaseEntries,
        knowledgeBaseSubjects,
        recentQueries,
        topContributors,
      ] = await Promise.all([
        this.asistantMessageRepository.countUserMessagesInRange(
          todayStart,
          tomorrowStart
        ),
        this.asistantMessageRepository.avgAssistantLatencyInRange(
          weekStart,
          tomorrowStart
        ),
        this.asistantFeedbackRepository.countInRange(weekStart, tomorrowStart),
        this.asistantFeedbackRepository.countPositiveInRange(
          weekStart,
          tomorrowStart
        ),
        this.asistantKbEntryRepository.countAll(),
        this.asistantKbSubjectRepository.listWithEntryCounts(),
        this.asistantMessageRepository.listRecentUserMessagesWithSubject(6),
        this.asistantKbEntryRepository.listTopContributors(5),
      ]);

      const accuracyRate = feedbackTotal
        ? Number(((feedbackPositive / feedbackTotal) * 100).toFixed(2))
        : 0;

      this.logger.debug("Asistant dashboard data fetched", {
        questions_today: questionsToday,
        accuracy_rate: accuracyRate,
        knowledge_base_entries: knowledgeBaseEntries,
        avg_response_time: Number(avgResponseTime.toFixed(2)),
      });

      return ResponseBuilder.success<AdminAsistantDashboardResponse>(
        {
          summary: {
            questions_today: questionsToday,
            accuracy_rate: accuracyRate,
            knowledge_base_entries: knowledgeBaseEntries,
            avg_response_time: Number(avgResponseTime.toFixed(2)),
          },
          knowledge_base: knowledgeBaseSubjects.map(item => ({
            ...item.subject.toJSON(),
            entry_count: item.entry_count,
          })),
          recent_queries: recentQueries.map(item => ({
            id: item.id,
            question: item.question,
            subject: item.subject,
            created_at: item.created_at,
            rating: null,
          })),
          top_contributors: topContributors,
        },
        "Asistant dashboard fetched successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to fetch Asistant dashboard",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminAsistantDashboardResponse>(
        createInternalError("Failed to fetch Asistant dashboard")
      );
    }
  }

  private startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  private addDays(date: Date, days: number): Date {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
  }
}

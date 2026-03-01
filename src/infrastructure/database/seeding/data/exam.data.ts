/*
 * Exam seed data
 */
import {
  ExamAudience,
  ExamBoard,
  ExamDifficulty,
  ExamPassPercentage,
  ExamStatus,
  ExamType,
} from "@/common";

export interface ExamSeed {
  title: string;
  description?: string;
  subjectName: string;
  examType: ExamType;
  totalQuestions?: number;
  durationMinutes: number;
  releaseDate?: Date;
  examTags?: string[];
  totalMark?: number;
  examBoard?: ExamBoard;
  examDifficulty?: ExamDifficulty;
  passPercentage?: ExamPassPercentage;
  examAudience?: ExamAudience;
  status?: ExamStatus;
}

export const EXAM_SEEDS: ExamSeed[] = [
  {
    title: "Mathematics Mock Exam",
    description: "Core arithmetic and basic algebra practice.",
    subjectName: "Mathematics",
    examType: ExamType.MOCK,
    totalQuestions: 5,
    durationMinutes: 30,
    examTags: ["arithmetic", "algebra", "basics"],
    examDifficulty: ExamDifficulty.EASY,
    passPercentage: ExamPassPercentage.FIFTY,
    examAudience: ExamAudience.STUDENTS,
    examBoard: ExamBoard.BOTH,
    status: ExamStatus.DRAFT,
  },
  {
    title: "Biology Quiz: Cell Basics",
    description: "Short quiz on cell structure and functions.",
    subjectName: "Biology",
    examType: ExamType.QUIZ,
    totalQuestions: 4,
    durationMinutes: 20,
    examTags: ["cells", "biology", "basics"],
    examDifficulty: ExamDifficulty.MEDIUM,
    passPercentage: ExamPassPercentage.FIFTY,
    examAudience: ExamAudience.STUDENTS,
    examBoard: ExamBoard.WEAC,
    status: ExamStatus.SCHEDULED,
  },
];

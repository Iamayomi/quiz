/*
 * Question seed data
 */
import { QuestionType } from "@/common";
import { QuestionContent, QuestionMeta } from "@/infrastructure/database/types";

export interface QuestionOptionSeed {
  content: {
    text?: string;
    image?: string;
  };
  is_correct?: boolean;
}

export interface QuestionSeed {
  examTitle: string;
  subjectName?: string;
  question_type: QuestionType;
  content: QuestionContent;
  meta?: QuestionMeta;
  options?: QuestionOptionSeed[];
}

export const QUESTION_SEEDS: QuestionSeed[] = [
  {
    examTitle: "Mathematics Mock Exam",
    subjectName: "Mathematics",
    question_type: QuestionType.MCQ,
    content: {
      text: "What is 2 + 2?",
      answer: "4",
      explanation: "Adding 2 and 2 gives 4.",
    },
    meta: {
      tags: ["arithmetic"],
      time_estimate: 30,
    },
    options: [
      { content: { text: "3" } },
      { content: { text: "4" }, is_correct: true },
      { content: { text: "5" } },
      { content: { text: "6" } },
    ],
  },
  {
    examTitle: "Mathematics Mock Exam",
    subjectName: "Mathematics",
    question_type: QuestionType.MCQ_MULTI,
    content: {
      text: "Which of the following are prime numbers?",
      explanation: "Prime numbers have exactly two distinct positive divisors.",
    },
    meta: {
      tags: ["numbers", "primes"],
      time_estimate: 45,
    },
    options: [
      { content: { text: "2" }, is_correct: true },
      { content: { text: "3" }, is_correct: true },
      { content: { text: "4" } },
      { content: { text: "5" }, is_correct: true },
      { content: { text: "6" } },
    ],
  },
  {
    examTitle: "Mathematics Mock Exam",
    subjectName: "Mathematics",
    question_type: QuestionType.BOOLEAN,
    content: {
      text: "Zero is an even number.",
      answer: true,
      explanation:
        "A number is even if it is divisible by 2; 0 is divisible by 2.",
    },
    meta: {
      tags: ["even-odd"],
      time_estimate: 20,
    },
  },
  {
    examTitle: "Mathematics Mock Exam",
    subjectName: "Mathematics",
    question_type: QuestionType.SHORT,
    content: {
      text: "Simplify 12/4.",
      answer: "3",
      explanation: "Divide numerator and denominator by 4.",
    },
    meta: {
      tags: ["fractions"],
      time_estimate: 25,
    },
  },
  {
    examTitle: "Mathematics Mock Exam",
    subjectName: "Mathematics",
    question_type: QuestionType.LONG,
    content: {
      text: "Explain the Pythagorean theorem.",
      answer:
        "In a right triangle, the square of the hypotenuse equals the sum of the squares of the other two sides.",
      explanation: "Use a^2 + b^2 = c^2 for a right triangle.",
    },
    meta: {
      tags: ["geometry"],
      time_estimate: 90,
    },
  },
  {
    examTitle: "Biology Quiz: Cell Basics",
    subjectName: "Biology",
    question_type: QuestionType.MCQ,
    content: {
      text: "What is the basic unit of life?",
      answer: "Cell",
      explanation:
        "Cells are the smallest units that can carry out life processes.",
    },
    meta: {
      tags: ["cells"],
      time_estimate: 30,
    },
    options: [
      { content: { text: "Atom" } },
      { content: { text: "Cell" }, is_correct: true },
      { content: { text: "Tissue" } },
      { content: { text: "Organ" } },
    ],
  },
  {
    examTitle: "Biology Quiz: Cell Basics",
    subjectName: "Biology",
    question_type: QuestionType.MCQ_MULTI,
    content: {
      text: "Select the organelles found in a typical animal cell.",
      explanation: "Animal cells contain many organelles but not chloroplasts.",
    },
    meta: {
      tags: ["cell-organelles"],
      time_estimate: 50,
    },
    options: [
      { content: { text: "Nucleus" }, is_correct: true },
      { content: { text: "Mitochondria" }, is_correct: true },
      { content: { text: "Chloroplast" } },
      { content: { text: "Ribosome" }, is_correct: true },
      { content: { text: "Cell wall" } },
    ],
  },
  {
    examTitle: "Biology Quiz: Cell Basics",
    subjectName: "Biology",
    question_type: QuestionType.BOOLEAN,
    content: {
      text: "Photosynthesis occurs in mitochondria.",
      answer: false,
      explanation: "Photosynthesis occurs in chloroplasts, not mitochondria.",
    },
    meta: {
      tags: ["photosynthesis"],
      time_estimate: 20,
    },
  },
  {
    examTitle: "Biology Quiz: Cell Basics",
    subjectName: "Biology",
    question_type: QuestionType.SHORT,
    content: {
      text: "What molecule carries genetic information in most organisms?",
      answer: "DNA",
      explanation: "DNA stores the genetic instructions for life.",
    },
    meta: {
      tags: ["genetics"],
      time_estimate: 30,
    },
  },
];

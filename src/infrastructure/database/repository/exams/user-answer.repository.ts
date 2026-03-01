import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { eq, sql, inArray } from "drizzle-orm";
import { BaseRepository } from "../../base";
import { userAnswersTable } from "@/infrastructure/database/schema";
import {
  NewUserAnswer,
  UserAnswer,
} from "../../types/user-answers/user-answer.types";
import { UserAnswer as UserAnswerEntity } from "@/domain/user-answers/entities";
import { UserAnswerProps } from "@/domain/user-answers/interfaces";

@Injectable()
export class UserAnswerRepository extends BaseRepository<
  typeof userAnswersTable,
  UserAnswer,
  NewUserAnswer
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, userAnswersTable);
  }

  private toEntity(row: UserAnswer | null): UserAnswerEntity | null {
    if (!row) return null;
    const props: UserAnswerProps = {
      id: row.id,
      session_id: row.sessionId,
      question_id: row.questionId,
      option_id: row.optionId ?? null,
      answer_text: row.answerText ?? null,
      is_correct: row.isCorrect ?? null,
      answered_at: row.answeredAt,
    };
    return UserAnswerEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<UserAnswerProps>
  ): Partial<NewUserAnswer> {
    const update: Partial<NewUserAnswer> = {};
    if (patch.session_id !== undefined) update.sessionId = patch.session_id;
    if (patch.question_id !== undefined) update.questionId = patch.question_id;
    if (patch.option_id !== undefined) update.optionId = patch.option_id;
    if (patch.answer_text !== undefined) update.answerText = patch.answer_text;
    if (patch.is_correct !== undefined) update.isCorrect = patch.is_correct;
    if (patch.answered_at !== undefined) update.answeredAt = patch.answered_at;
    return update;
  }

  async findById(id: string | number): Promise<UserAnswerEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async createEntity(entity: UserAnswerEntity): Promise<UserAnswerEntity> {
    const row = await super.create({
      sessionId: entity.sessionId,
      questionId: entity.questionId,
      optionId: entity.optionId ?? null,
      answerText: entity.answerText ?? null,
      isCorrect: entity.isCorrect ?? null,
      answeredAt: entity.answeredAt,
    });
    return this.toEntity(row)!;
  }

  async createEntities(
    entities: Array<{
      session_id: string;
      question_id: string;
      option_id?: string | null;
      answer_text?: string | null;
      is_correct?: boolean | null;
    }>
  ): Promise<UserAnswerEntity[]> {
    const rows = await super.createMany(
      entities.map(entity => ({
        sessionId: entity.session_id,
        questionId: entity.question_id,
        optionId: entity.option_id ?? null,
        answerText: entity.answer_text ?? null,
        isCorrect: entity.is_correct ?? null,
      }))
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async updateById(
    id: string | number,
    patch: Partial<UserAnswerProps>
  ): Promise<UserAnswerEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async findBySessionId(sessionId: string): Promise<UserAnswerEntity[]> {
    const rows = await this.findMany(eq(userAnswersTable.sessionId, sessionId));
    return rows.map(row => this.toEntity(row)!);
  }

  async findByQuestionId(questionId: string): Promise<UserAnswerEntity[]> {
    const rows = await this.findMany(
      eq(userAnswersTable.questionId, questionId)
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async findBySessionAndQuestion(
    sessionId: string,
    questionId: string
  ): Promise<UserAnswerEntity[]> {
    const rows = await this.findMany(
      sql`${userAnswersTable.sessionId} = ${sessionId} AND ${userAnswersTable.questionId} = ${questionId}`
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async deleteBySessionAndQuestion(
    sessionId: string,
    questionId: string
  ): Promise<void> {
    await this.db
      .delete(userAnswersTable)
      .where(
        sql`${userAnswersTable.sessionId} = ${sessionId} AND ${userAnswersTable.questionId} = ${questionId}`
      );
  }

  async countDistinctQuestionsBySession(sessionId: string): Promise<number> {
    const result = await this.db
      .select({
        value: sql<number>`COUNT(DISTINCT ${userAnswersTable.questionId})`,
      })
      .from(userAnswersTable)
      .where(eq(userAnswersTable.sessionId, sessionId));
    return Number(result[0]?.value ?? 0);
  }

  async findBySessionIds(sessionIds: string[]): Promise<UserAnswerEntity[]> {
    if (sessionIds.length === 0) return [];
    const rows = await this.findMany(
      inArray(userAnswersTable.sessionId, sessionIds)
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async findManyEntities(
    where?: any,
    options?: {
      orderBy?: any;
      limit?: number;
      offset?: number;
    }
  ): Promise<UserAnswerEntity[]> {
    const rows = await super.findMany(where, options);
    return rows.map(row => this.toEntity(row)!);
  }
}

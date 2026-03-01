import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { eq, inArray } from "drizzle-orm";
import { optionsTable } from "@/infrastructure/database/schema";
import { BaseRepository } from "../../base";
import {
  QuestionOption,
  NewQuestionOption,
} from "../../types/questions/question-option.types";
import { QuestionOption as QuestionOptionEntity } from "@/domain/questions/entities";
import { QuestionOptionProps } from "@/domain/questions/interfaces";

@Injectable()
export class QuestionOptionRepository extends BaseRepository<
  typeof optionsTable,
  QuestionOption,
  NewQuestionOption
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, optionsTable);
  }

  private toEntity(row: QuestionOption | null): QuestionOptionEntity | null {
    if (!row) return null;
    const props: QuestionOptionProps = {
      id: row.id,
      question_id: row.questionId,
      content: row.content,
      is_correct: row.isCorrect ?? false,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return QuestionOptionEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<QuestionOptionProps>
  ): Partial<NewQuestionOption> {
    const update: Partial<NewQuestionOption> = {};
    if (patch.question_id !== undefined) update.questionId = patch.question_id;
    if (patch.content !== undefined) update.content = patch.content;
    if (patch.is_correct !== undefined) update.isCorrect = patch.is_correct;
    return update;
  }

  async findById(id: string | number): Promise<QuestionOptionEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async createEntity(
    entity: QuestionOptionEntity
  ): Promise<QuestionOptionEntity> {
    const row = await super.create({
      questionId: entity.questionId,
      content: entity.content,
      isCorrect: entity.isCorrect,
    });
    return this.toEntity(row)!;
  }

  async createEntities(
    entities: QuestionOptionEntity[]
  ): Promise<QuestionOptionEntity[]> {
    const rows = await super.createMany(
      entities.map(entity => ({
        questionId: entity.questionId,
        content: entity.content,
        isCorrect: entity.isCorrect,
      }))
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async updateById(
    id: string | number,
    patch: Partial<QuestionOptionProps>
  ): Promise<QuestionOptionEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  /**
   * Find options by question ID
   */
  async findByQuestionId(questionId: string): Promise<QuestionOptionEntity[]> {
    const rows = await this.db
      .select()
      .from(optionsTable)
      .where(eq(optionsTable.questionId, questionId));
    return rows.map(row => this.toEntity(row)!);
  }

  /**
   * Find options by multiple question IDs
   */
  async findByQuestionIds(
    questionIds: string[]
  ): Promise<QuestionOptionEntity[]> {
    if (questionIds.length === 0) return [];
    const rows = await this.db
      .select()
      .from(optionsTable)
      .where(inArray(optionsTable.questionId, questionIds));
    return rows.map(row => this.toEntity(row)!);
  }

  /**
   * Delete all options for a question
   */
  async deleteByQuestionId(questionId: string): Promise<void> {
    await this.db
      .delete(optionsTable)
      .where(eq(optionsTable.questionId, questionId));
  }
}

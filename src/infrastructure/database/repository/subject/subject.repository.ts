import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import { eq, ilike } from "drizzle-orm";
import { Subject, NewSubject } from "../../types";
import { subjectsTable } from "@/infrastructure/database/schema";
import { BaseRepository } from "../../base";
import { Subject as SubjectEntity } from "@/domain/subject/entities";
import { SubjectProps } from "@/domain/subject/interfaces";

@Injectable()
export class SubjectRepository extends BaseRepository<
  typeof subjectsTable,
  Subject,
  NewSubject
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, subjectsTable);
  }

  private toEntity(row: Subject | null): SubjectEntity | null {
    if (!row) return null;
    const props: SubjectProps = {
      id: row.id,
      subject_name: row.subjectName ?? "",
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return SubjectEntity.fromPersistence(props);
  }

  private toUpdatePayload(patch: Partial<SubjectProps>): Partial<NewSubject> {
    const update: Partial<NewSubject> = {};
    if (patch.subject_name !== undefined)
      update.subjectName = patch.subject_name;
    return update;
  }

  async findById(id: string | number): Promise<SubjectEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  /**
   * Find subject by name (excluding soft-deleted)
   */
  async findByName(subjectName: string): Promise<SubjectEntity | null> {
    return this.toEntity(
      await this.findOne(eq(subjectsTable.subjectName, subjectName))
    );
  }

  /**
   * Get all subjects (excluding soft-deleted)
   */
  async findAll(): Promise<SubjectEntity[]> {
    const rows = await this.findMany(undefined, {
      orderBy: [{ column: "createdAt", direction: "asc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  /**
   * Create Bulks Subjects
   */
  async createBulks(data: SubjectProps[]): Promise<SubjectEntity[]> {
    const rows = await this.createMany(
      data.map(item => ({
        subjectName: item.subject_name,
      }))
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: SubjectEntity): Promise<SubjectEntity> {
    const row = await super.create({
      subjectName: entity.subjectName,
    });
    return this.toEntity(row)!;
  }

  /**
   * Update subject by ID
   */
  async update(
    id: string,
    data: Partial<SubjectProps>
  ): Promise<SubjectEntity | null> {
    return this.updateById(id, data);
  }

  async updateById(
    id: string | number,
    patch: Partial<SubjectProps>
  ): Promise<SubjectEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async paginateBySearch(params: {
    page?: number;
    limit?: number;
    search?: string;
  }) {
    const where = params.search
      ? ilike(subjectsTable.subjectName, `%${params.search}%`)
      : undefined;
    const result = await super.paginate({
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      where,
      orderBy: [{ column: "createdAt", direction: "desc" }],
    });
    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }

  /**
   * Get subject stats (admin)
   */
  async getStats() {
    const total = await this.count();
    return { total };
  }

  /**
   * Check if subject exists by name
   */
  async existsByName(subjectName: string): Promise<boolean> {
    return this.exists(eq(subjectsTable.subjectName, subjectName));
  }
}

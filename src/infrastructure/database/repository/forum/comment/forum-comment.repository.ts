import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import { eq } from "drizzle-orm";
import { BaseRepository } from "@/infrastructure/database/base";
import { forumCommentsTable } from "@/infrastructure/database/schema";
import { ForumComment, NewForumComment } from "@/infrastructure/database/types";
import {
  ForumComment as ForumCommentEntity,
} from "@/domain/forum-comments/entities/forum-comment.entity";
import {
  ForumCommentProps,
} from "@/domain/forum-comments/interfaces/forum-comment.interface";
import { DrizzleDb } from "@/infrastructure/database/database.types";

@Injectable()
export class ForumCommentRepository extends BaseRepository<
  typeof forumCommentsTable,
  ForumComment,
  NewForumComment
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, forumCommentsTable);
  }

  private toEntity(row: ForumComment | null): ForumCommentEntity | null {
    if (!row) return null;
    const props: ForumCommentProps = {
      id: row.id,
      post_id: row.postId,
      author_id: row.authorId,
      parent_comment_id: row.parentCommentId,
      content: row.content,
      is_edited: row.isEdited,
      deleted_at: row.deletedAt,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return ForumCommentEntity.fromPersistence(props);
  }

  private toUpdatePayload(
    patch: Partial<ForumCommentProps>
  ): Partial<NewForumComment> {
    const update: Partial<NewForumComment> = {};
    if (patch.post_id !== undefined) update.postId = patch.post_id;
    if (patch.author_id !== undefined) update.authorId = patch.author_id;
    if (patch.parent_comment_id !== undefined)
      update.parentCommentId = patch.parent_comment_id;
    if (patch.content !== undefined) update.content = patch.content;
    if (patch.is_edited !== undefined) update.isEdited = patch.is_edited;
    if (patch.deleted_at !== undefined) update.deletedAt = patch.deleted_at;
    return update;
  }

  async findById(id: string | number): Promise<ForumCommentEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByPostId(postId: string): Promise<ForumCommentEntity[]> {
    const rows = await super.findMany(eq(forumCommentsTable.postId, postId), {
      orderBy: [{ column: "createdAt", direction: "asc" }],
    });
    return rows.map(row => this.toEntity(row)!);
  }

  async createEntity(entity: ForumCommentEntity): Promise<ForumCommentEntity> {
    const row = await super.create({
      postId: entity.postId,
      authorId: entity.authorId,
      parentCommentId: entity.parentCommentId ?? null,
      content: entity.content,
      isEdited: entity.isEdited,
    });
    return this.toEntity(row)!;
  }

  async updateById(
    id: string | number,
    patch: Partial<ForumCommentProps>
  ): Promise<ForumCommentEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async paginateByPostId(postId: string, page = 1, limit = 10) {
    const result = await super.paginate({
      page,
      limit,
      where: eq(forumCommentsTable.postId, postId),
      orderBy: [{ column: "createdAt", direction: "asc" }],
    });
    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }
}

import { ApiProperty } from "@nestjs/swagger";
import { ForumBookmarkResponseDto } from "../bookmarks/forum-bookmark.response.dto";
import { ForumCategoryResponseDto } from "../categories/forum-category.response.dto";
import { ForumCommentResponseDto } from "../comments/forum-comment.response.dto";
import { ForumPostResponseDto } from "../posts/forum-post.response.dto";
import { ForumReportResponseDto } from "../reports/forum-report.response.dto";
import { ForumThreadResponseDto } from "../threads/forum-thread.response.dto";

export class PaginatedForumCategoriesResponseDto {
  @ApiProperty({ type: [ForumCategoryResponseDto] })
  items: ForumCategoryResponseDto[];

  @ApiProperty({ example: 120 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 6 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNext: boolean;

  @ApiProperty({ example: false })
  hasPrev: boolean;
}

export class PaginatedForumThreadsResponseDto {
  @ApiProperty({ type: [ForumThreadResponseDto] })
  items: ForumThreadResponseDto[];

  @ApiProperty({ example: 120 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 6 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNext: boolean;

  @ApiProperty({ example: false })
  hasPrev: boolean;
}

export class PaginatedForumPostsResponseDto {
  @ApiProperty({ type: [ForumPostResponseDto] })
  items: ForumPostResponseDto[];

  @ApiProperty({ example: 120 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 6 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNext: boolean;

  @ApiProperty({ example: false })
  hasPrev: boolean;
}

export class PaginatedForumCommentsResponseDto {
  @ApiProperty({ type: [ForumCommentResponseDto] })
  items: ForumCommentResponseDto[];

  @ApiProperty({ example: 120 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 6 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNext: boolean;

  @ApiProperty({ example: false })
  hasPrev: boolean;
}

export class PaginatedForumReportsResponseDto {
  @ApiProperty({ type: [ForumReportResponseDto] })
  items: ForumReportResponseDto[];

  @ApiProperty({ example: 120 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 6 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNext: boolean;

  @ApiProperty({ example: false })
  hasPrev: boolean;
}

export class PaginatedForumBookmarksResponseDto {
  @ApiProperty({ type: [ForumBookmarkResponseDto] })
  items: ForumBookmarkResponseDto[];

  @ApiProperty({ example: 120 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 6 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNext: boolean;

  @ApiProperty({ example: false })
  hasPrev: boolean;
}

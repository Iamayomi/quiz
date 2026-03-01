import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import { ForumBookmarkResponseDto } from "./forum-bookmark.response.dto";
import { PaginatedForumBookmarksResponseDto } from "../pagination/forum-pagination.response.dto";

export class ForumBookmarkApiResponseDto extends ApiResponseDto<ForumBookmarkResponseDto> {
  @ApiProperty({ type: ForumBookmarkResponseDto })
  data: ForumBookmarkResponseDto;
}

export class PaginatedForumBookmarksApiResponseDto extends ApiResponseDto<PaginatedForumBookmarksResponseDto> {
  @ApiProperty({ type: PaginatedForumBookmarksResponseDto })
  data: PaginatedForumBookmarksResponseDto;
}

import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import { ForumPostResponseDto } from "./forum-post.response.dto";
import { PaginatedForumPostsResponseDto } from "../pagination/forum-pagination.response.dto";

export class ForumPostApiResponseDto extends ApiResponseDto<ForumPostResponseDto> {
  @ApiProperty({ type: ForumPostResponseDto })
  data: ForumPostResponseDto;
}

export class PaginatedForumPostsApiResponseDto extends ApiResponseDto<PaginatedForumPostsResponseDto> {
  @ApiProperty({ type: PaginatedForumPostsResponseDto })
  data: PaginatedForumPostsResponseDto;
}

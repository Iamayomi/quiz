import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import { ForumCommentResponseDto } from "./forum-comment.response.dto";
import { PaginatedForumCommentsResponseDto } from "../pagination/forum-pagination.response.dto";

export class ForumCommentApiResponseDto extends ApiResponseDto<ForumCommentResponseDto> {
  @ApiProperty({ type: ForumCommentResponseDto })
  data: ForumCommentResponseDto;
}

export class PaginatedForumCommentsApiResponseDto extends ApiResponseDto<PaginatedForumCommentsResponseDto> {
  @ApiProperty({ type: PaginatedForumCommentsResponseDto })
  data: PaginatedForumCommentsResponseDto;
}

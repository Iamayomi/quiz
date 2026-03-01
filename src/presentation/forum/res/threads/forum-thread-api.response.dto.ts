import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import { ForumThreadResponseDto } from "./forum-thread.response.dto";
import { PaginatedForumThreadsResponseDto } from "../pagination/forum-pagination.response.dto";

export class ForumThreadApiResponseDto extends ApiResponseDto<ForumThreadResponseDto> {
  @ApiProperty({ type: ForumThreadResponseDto })
  data: ForumThreadResponseDto;
}

export class PaginatedForumThreadsApiResponseDto extends ApiResponseDto<PaginatedForumThreadsResponseDto> {
  @ApiProperty({ type: PaginatedForumThreadsResponseDto })
  data: PaginatedForumThreadsResponseDto;
}

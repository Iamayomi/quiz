import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import {
  ForumCommentReactionResponseDto,
  ForumPostReactionResponseDto,
} from "./forum-reaction.response.dto";

export class ForumPostReactionApiResponseDto extends ApiResponseDto<ForumPostReactionResponseDto> {
  @ApiProperty({ type: ForumPostReactionResponseDto })
  data: ForumPostReactionResponseDto;
}

export class ForumCommentReactionApiResponseDto extends ApiResponseDto<ForumCommentReactionResponseDto> {
  @ApiProperty({ type: ForumCommentReactionResponseDto })
  data: ForumCommentReactionResponseDto;
}

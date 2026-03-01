import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import { ForumModerationStatsResponseDto } from "./forum-moderation-stats.response.dto";

export class ForumModerationStatsApiResponseDto extends ApiResponseDto<ForumModerationStatsResponseDto> {
  @ApiProperty({ type: ForumModerationStatsResponseDto })
  data: ForumModerationStatsResponseDto;
}

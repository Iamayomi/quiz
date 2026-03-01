import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import { ForumStatsResponseDto } from "./forum-stats.response.dto";

export class ForumStatsApiResponseDto extends ApiResponseDto<ForumStatsResponseDto> {
  @ApiProperty({ type: ForumStatsResponseDto })
  data: ForumStatsResponseDto;
}

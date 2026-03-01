import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import { ForumTopContributorResponseDto } from "./forum-top-contributor.response.dto";

export class ForumTopContributorsApiResponseDto extends ApiResponseDto<
  ForumTopContributorResponseDto[]
> {
  @ApiProperty({ type: [ForumTopContributorResponseDto] })
  data: ForumTopContributorResponseDto[];
}

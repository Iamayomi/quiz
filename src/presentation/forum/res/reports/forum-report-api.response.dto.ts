import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import { ForumReportResponseDto } from "./forum-report.response.dto";
import { PaginatedForumReportsResponseDto } from "../pagination/forum-pagination.response.dto";

export class ForumReportApiResponseDto extends ApiResponseDto<ForumReportResponseDto> {
  @ApiProperty({ type: ForumReportResponseDto })
  data: ForumReportResponseDto;
}

export class PaginatedForumReportsApiResponseDto extends ApiResponseDto<PaginatedForumReportsResponseDto> {
  @ApiProperty({ type: PaginatedForumReportsResponseDto })
  data: PaginatedForumReportsResponseDto;
}

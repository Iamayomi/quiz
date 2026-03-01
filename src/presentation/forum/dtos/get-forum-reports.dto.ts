import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsEnum, IsInt, IsOptional, Min } from "class-validator";
import { ForumReportStatus } from "@/common";

export class GetForumReportsDto {
  @ApiPropertyOptional({
    description: "Filter by status",
    enum: ForumReportStatus,
  })
  @IsEnum(ForumReportStatus)
  @IsOptional()
  status?: ForumReportStatus;

  @ApiPropertyOptional({
    description: "Page number",
    example: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({
    description: "Items per page",
    example: 20,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  limit?: number = 20;
}

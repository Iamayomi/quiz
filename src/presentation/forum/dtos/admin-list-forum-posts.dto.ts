import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, Min } from "class-validator";

export class AdminListForumPostsDto {
  @ApiPropertyOptional({
    description:
      "Filter posts by status: pinned posts are in pinned threads; reported posts have open reports; banned posts are authored by suspended users",
    enum: ["all", "pinned", "reported", "banned"],
    default: "all",
  })
  @IsIn(["all", "pinned", "reported", "banned"])
  @IsOptional()
  filter?: "all" | "pinned" | "reported" | "banned" = "all";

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

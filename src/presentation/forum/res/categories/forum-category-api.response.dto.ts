import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import { ForumCategoryResponseDto } from "./forum-category.response.dto";
import { PaginatedForumCategoriesResponseDto } from "../pagination/forum-pagination.response.dto";

export class ForumCategoryApiResponseDto extends ApiResponseDto<ForumCategoryResponseDto> {
  @ApiProperty({ type: ForumCategoryResponseDto })
  data: ForumCategoryResponseDto;
}

export class PaginatedForumCategoriesApiResponseDto extends ApiResponseDto<PaginatedForumCategoriesResponseDto> {
  @ApiProperty({ type: PaginatedForumCategoriesResponseDto })
  data: PaginatedForumCategoriesResponseDto;
}

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { ApiResponseDto, Message, RequireRoles, Role } from "@/common";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  AdminCreateForumCategoryUseCase,
  AdminDeleteForumCategoryUseCase,
  AdminUpdateForumCategoryUseCase,
  GetForumCategoriesUseCase,
  GetForumCategoryUseCase,
} from "@/domain/forum-categories";
import {
  AdminCreateForumCategoryDto,
  AdminDeleteForumCategoryDto,
  AdminUpdateForumCategoryDto,
  GetForumCategoriesDto,
  GetForumCategoryDto,
} from "../dtos";
import {
  ForumCategoryApiResponseDto,
  ForumCategoryResponseDto,
  PaginatedForumCategoriesApiResponseDto,
  PaginatedForumCategoriesResponseDto,
} from "../res";

@ApiTags("Forum Categories")
@ApiExtraModels(
  ApiResponseDto,
  ForumCategoryApiResponseDto,
  ForumCategoryResponseDto,
  PaginatedForumCategoriesApiResponseDto,
  PaginatedForumCategoriesResponseDto
)
@Controller({ path: "forum/categories", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
export class ForumCategoriesController {
  constructor(
    private readonly adminCreateForumCategoryUseCase: AdminCreateForumCategoryUseCase,
    private readonly adminUpdateForumCategoryUseCase: AdminUpdateForumCategoryUseCase,
    private readonly adminDeleteForumCategoryUseCase: AdminDeleteForumCategoryUseCase,
    private readonly getForumCategoriesUseCase: GetForumCategoriesUseCase,
    private readonly getForumCategoryUseCase: GetForumCategoryUseCase
  ) {}

  @Message("Forum category created successfully")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Create forum category" })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: ForumCategoryApiResponseDto,
  })
  async createCategory(@Body() payload: AdminCreateForumCategoryDto) {
    return this.adminCreateForumCategoryUseCase.execute(payload);
  }

  @Message("Forum categories fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get forum categories" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: PaginatedForumCategoriesApiResponseDto,
  })
  async getCategories(@Query() query: GetForumCategoriesDto) {
    return this.getForumCategoriesUseCase.execute(query);
  }

  @Message("Forum category fetched successfully")
  @Get(":category_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get forum category" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumCategoryApiResponseDto,
  })
  async getCategory(@Param() params: GetForumCategoryDto) {
    return this.getForumCategoryUseCase.execute(params);
  }

  @Message("Forum category updated successfully")
  @Patch(":category_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Update forum category" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumCategoryApiResponseDto,
  })
  async updateCategory(@Body() payload: AdminUpdateForumCategoryDto) {
    return this.adminUpdateForumCategoryUseCase.execute(payload);
  }

  @Message("Forum category deleted successfully")
  @Delete(":category_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Delete forum category" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumCategoryApiResponseDto,
  })
  async deleteCategory(@Param() params: AdminDeleteForumCategoryDto) {
    return this.adminDeleteForumCategoryUseCase.execute(params);
  }
}

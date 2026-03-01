import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
import { ApiResponseDto, HttpUserId, Message } from "@/common";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  CreateForumBookmarkUseCase,
  DeleteForumBookmarkUseCase,
  GetForumBookmarksUseCase,
} from "@/domain/forum-bookmark";
import {
  CreateForumBookmarkDto,
  DeleteForumBookmarkDto,
  GetForumBookmarksDto,
} from "../dtos";
import {
  ForumBookmarkApiResponseDto,
  ForumBookmarkResponseDto,
  PaginatedForumBookmarksApiResponseDto,
  PaginatedForumBookmarksResponseDto,
} from "../res";

@ApiTags("Forum Bookmarks")
@ApiExtraModels(
  ApiResponseDto,
  ForumBookmarkApiResponseDto,
  ForumBookmarkResponseDto,
  PaginatedForumBookmarksApiResponseDto,
  PaginatedForumBookmarksResponseDto
)
@Controller({ path: "forum/bookmarks", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
export class ForumBookmarksController {
  constructor(
    private readonly createForumBookmarkUseCase: CreateForumBookmarkUseCase,
    private readonly deleteForumBookmarkUseCase: DeleteForumBookmarkUseCase,
    private readonly getForumBookmarksUseCase: GetForumBookmarksUseCase
  ) {}

  @Message("Bookmark saved")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create bookmark" })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: ForumBookmarkApiResponseDto,
  })
  async createBookmark(
    @Body() payload: CreateForumBookmarkDto,
    @HttpUserId() userId: string
  ) {
    return this.createForumBookmarkUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Bookmarks fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List bookmarks" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: PaginatedForumBookmarksApiResponseDto,
  })
  async getBookmarks(
    @Query() query: GetForumBookmarksDto,
    @HttpUserId() userId: string
  ) {
    return this.getForumBookmarksUseCase.execute({
      ...query,
      user_id: userId,
    });
  }

  @Message("Bookmark removed")
  @Delete(":entity_type/:entity_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Remove bookmark" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumBookmarkApiResponseDto,
  })
  async deleteBookmark(
    @Param() params: DeleteForumBookmarkDto,
    @HttpUserId() userId: string
  ) {
    return this.deleteForumBookmarkUseCase.execute({
      ...params,
      user_id: userId,
    });
  }
}

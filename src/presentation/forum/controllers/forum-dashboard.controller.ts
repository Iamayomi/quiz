import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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
import { AdminListForumPostsDto } from "../dtos";
import {
  ForumModerationStatsApiResponseDto,
  ForumModerationStatsResponseDto,
  ForumStatsApiResponseDto,
  ForumStatsResponseDto,
  ForumTopContributorsApiResponseDto,
  ForumTopContributorResponseDto,
  PaginatedForumPostsApiResponseDto,
  PaginatedForumPostsResponseDto,
} from "../res";
import {
  AdminGetForumStatsUseCase,
  AdminGetForumPostsUseCase,
  AdminGetForumTopContributorsUseCase,
  AdminGetForumModerationStatsUseCase,
} from "@/domain/forum-stats";

@ApiTags("Forum Dashboard")
@ApiExtraModels(
  ApiResponseDto,
  ForumStatsApiResponseDto,
  ForumStatsResponseDto,
  PaginatedForumPostsApiResponseDto,
  PaginatedForumPostsResponseDto,
  ForumTopContributorsApiResponseDto,
  ForumTopContributorResponseDto,
  ForumModerationStatsApiResponseDto,
  ForumModerationStatsResponseDto
)
@Controller({ path: "forum/dashboard", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
export class ForumDashboardController {
  constructor(
    private readonly adminGetForumStatsUseCase: AdminGetForumStatsUseCase,
    private readonly adminGetForumPostsUseCase: AdminGetForumPostsUseCase,
    private readonly adminGetForumTopContributorsUseCase: AdminGetForumTopContributorsUseCase,
    private readonly adminGetForumModerationStatsUseCase: AdminGetForumModerationStatsUseCase
  ) {}

  @Message("Forum dashboard fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Get forum dashboard stats" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumStatsApiResponseDto,
  })
  async getDashboard() {
    return this.adminGetForumStatsUseCase.execute();
  }

  @Message("Forum posts fetched successfully")
  @Get("admin/posts")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) List forum posts" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: PaginatedForumPostsApiResponseDto,
  })
  async getAdminPosts(@Query() query: AdminListForumPostsDto) {
    return this.adminGetForumPostsUseCase.execute(query);
  }

  @Message("Forum top contributors fetched successfully")
  @Get("top-contributors")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) List all top contributors" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumTopContributorsApiResponseDto,
  })
  async getTopContributors() {
    return this.adminGetForumTopContributorsUseCase.execute();
  }

  @Message("Forum moderation stats fetched successfully")
  @Get("moderation")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Get forum moderation stats" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ForumModerationStatsApiResponseDto,
  })
  async getModerationStats() {
    return this.adminGetForumModerationStatsUseCase.execute();
  }
}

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
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Message, RequireRoles, Role } from "@/common";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  AdminCreateBadgeUseCase,
  AdminDeleteBadgeUseCase,
  AdminGetBadgeUseCase,
  AdminGetBadgesUseCase,
  AdminUpdateBadgeUseCase,
} from "@/domain/game-badge/use-cases";
import {
  AdminCreateChallengeUseCase,
  AdminDeleteChallengeUseCase,
  AdminGetChallengeUseCase,
  AdminGetChallengesUseCase,
  AdminUpdateChallengeUseCase,
} from "@/domain/game-challenges/use-cases";
import {
  AdminGenerateLeaderboardUseCase,
  AdminGetDailyMetricsUseCase,
  AdminUpsertDailyMetricUseCase,
} from "@/domain/game-leaderboard/use-cases";
import {
  AdminCreateTaskUseCase,
  AdminDeleteTaskUseCase,
  AdminGetTaskUseCase,
  AdminGetTasksUseCase,
  AdminUpdateTaskUseCase,
} from "@/domain/game-tasks/use-cases";
import { AddXpTransactionUseCase } from "@/domain/game-xp/use-cases";
import {
  AdminAddXpDto,
  AdminCreateBadgeDto,
  AdminCreateChallengeDto,
  AdminCreateTaskDto,
  AdminGenerateLeaderboardDto,
  AdminGetBadgeDto,
  AdminGetChallengeDto,
  AdminGetTaskDto,
  AdminUpdateBadgeDto,
  AdminUpdateChallengeDto,
  AdminUpdateTaskDto,
  AdminUpsertDailyMetricDto,
  GetDailyMetricsDto,
} from "../dtos";

@ApiTags("Admin Game")
@Controller({ path: "admin/game", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
export class AdminGameController {
  constructor(
    private readonly adminCreateBadgeUseCase: AdminCreateBadgeUseCase,
    private readonly adminUpdateBadgeUseCase: AdminUpdateBadgeUseCase,
    private readonly adminDeleteBadgeUseCase: AdminDeleteBadgeUseCase,
    private readonly adminGetBadgeUseCase: AdminGetBadgeUseCase,
    private readonly adminGetBadgesUseCase: AdminGetBadgesUseCase,
    private readonly adminCreateTaskUseCase: AdminCreateTaskUseCase,
    private readonly adminUpdateTaskUseCase: AdminUpdateTaskUseCase,
    private readonly adminDeleteTaskUseCase: AdminDeleteTaskUseCase,
    private readonly adminGetTaskUseCase: AdminGetTaskUseCase,
    private readonly adminGetTasksUseCase: AdminGetTasksUseCase,
    private readonly adminCreateChallengeUseCase: AdminCreateChallengeUseCase,
    private readonly adminUpdateChallengeUseCase: AdminUpdateChallengeUseCase,
    private readonly adminDeleteChallengeUseCase: AdminDeleteChallengeUseCase,
    private readonly adminGetChallengeUseCase: AdminGetChallengeUseCase,
    private readonly adminGetChallengesUseCase: AdminGetChallengesUseCase,
    private readonly adminGenerateLeaderboardUseCase: AdminGenerateLeaderboardUseCase,
    private readonly addXpTransactionUseCase: AddXpTransactionUseCase,
    private readonly adminUpsertDailyMetricUseCase: AdminUpsertDailyMetricUseCase,
    private readonly adminGetDailyMetricsUseCase: AdminGetDailyMetricsUseCase
  ) {}

  @Message("Badge created successfully")
  @Post("badges")
  @HttpCode(HttpStatus.CREATED)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Create badge" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async createBadge(@Body() payload: AdminCreateBadgeDto) {
    return this.adminCreateBadgeUseCase.execute(payload);
  }

  @Message("Badges fetched successfully")
  @Get("badges")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) List badges" })
  @ApiResponse({ status: HttpStatus.OK })
  async listBadges() {
    return this.adminGetBadgesUseCase.execute();
  }

  @Message("Badge fetched successfully")
  @Get("badges/:badge_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Get badge" })
  @ApiResponse({ status: HttpStatus.OK })
  async getBadge(@Param() params: AdminGetBadgeDto) {
    return this.adminGetBadgeUseCase.execute(params);
  }

  @Message("Badge updated successfully")
  @Patch("badges/:badge_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Update badge" })
  @ApiResponse({ status: HttpStatus.OK })
  async updateBadge(@Body() payload: AdminUpdateBadgeDto) {
    return this.adminUpdateBadgeUseCase.execute(payload);
  }

  @Message("Badge deleted successfully")
  @Delete("badges/:badge_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Delete badge" })
  @ApiResponse({ status: HttpStatus.OK })
  async deleteBadge(@Param() params: AdminGetBadgeDto) {
    return this.adminDeleteBadgeUseCase.execute(params);
  }

  @Message("Task created successfully")
  @Post("tasks")
  @HttpCode(HttpStatus.CREATED)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Create task" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async createTask(@Body() payload: AdminCreateTaskDto) {
    return this.adminCreateTaskUseCase.execute(payload);
  }

  @Message("Tasks fetched successfully")
  @Get("tasks")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) List tasks" })
  @ApiResponse({ status: HttpStatus.OK })
  async listTasks() {
    return this.adminGetTasksUseCase.execute();
  }

  @Message("Task fetched successfully")
  @Get("tasks/:task_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Get task" })
  @ApiResponse({ status: HttpStatus.OK })
  async getTask(@Param() params: AdminGetTaskDto) {
    return this.adminGetTaskUseCase.execute(params);
  }

  @Message("Task updated successfully")
  @Patch("tasks/:task_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Update task" })
  @ApiResponse({ status: HttpStatus.OK })
  async updateTask(@Body() payload: AdminUpdateTaskDto) {
    return this.adminUpdateTaskUseCase.execute(payload);
  }

  @Message("Task deleted successfully")
  @Delete("tasks/:task_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Delete task" })
  @ApiResponse({ status: HttpStatus.OK })
  async deleteTask(@Param() params: AdminGetTaskDto) {
    return this.adminDeleteTaskUseCase.execute(params);
  }

  @Message("Challenge created successfully")
  @Post("challenges")
  @HttpCode(HttpStatus.CREATED)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Create challenge" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async createChallenge(@Body() payload: AdminCreateChallengeDto) {
    return this.adminCreateChallengeUseCase.execute(payload);
  }

  @Message("Challenges fetched successfully")
  @Get("challenges")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) List challenges" })
  @ApiResponse({ status: HttpStatus.OK })
  async listChallenges() {
    return this.adminGetChallengesUseCase.execute();
  }

  @Message("Challenge fetched successfully")
  @Get("challenges/:challenge_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Get challenge" })
  @ApiResponse({ status: HttpStatus.OK })
  async getChallenge(@Param() params: AdminGetChallengeDto) {
    return this.adminGetChallengeUseCase.execute(params);
  }

  @Message("Challenge updated successfully")
  @Patch("challenges/:challenge_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Update challenge" })
  @ApiResponse({ status: HttpStatus.OK })
  async updateChallenge(@Body() payload: AdminUpdateChallengeDto) {
    return this.adminUpdateChallengeUseCase.execute(payload);
  }

  @Message("Challenge deleted successfully")
  @Delete("challenges/:challenge_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Delete challenge" })
  @ApiResponse({ status: HttpStatus.OK })
  async deleteChallenge(@Param() params: AdminGetChallengeDto) {
    return this.adminDeleteChallengeUseCase.execute(params);
  }

  @Message("Leaderboard generated successfully")
  @Post("leaderboards/generate")
  @HttpCode(HttpStatus.CREATED)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Generate leaderboard" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async generateLeaderboard(@Body() payload: AdminGenerateLeaderboardDto) {
    return this.adminGenerateLeaderboardUseCase.execute(payload);
  }

  @Message("XP added successfully")
  @Post("xp")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Add XP" })
  @ApiResponse({ status: HttpStatus.OK })
  async addXp(@Body() payload: AdminAddXpDto) {
    return this.addXpTransactionUseCase.execute(payload);
  }

  @Message("Daily metric upserted successfully")
  @Post("metrics")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) Upsert daily metrics" })
  @ApiResponse({ status: HttpStatus.OK })
  async upsertMetrics(@Body() payload: AdminUpsertDailyMetricDto) {
    return this.adminUpsertDailyMetricUseCase.execute(payload);
  }

  @Message("Daily metrics fetched successfully")
  @Get("metrics")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @ApiOperation({ summary: "(Admin) List daily metrics" })
  @ApiResponse({ status: HttpStatus.OK })
  async listMetrics(@Query() query: GetDailyMetricsDto) {
    return this.adminGetDailyMetricsUseCase.execute(query);
  }
}

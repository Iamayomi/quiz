import {
  Body,
  Controller,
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
import { HttpUserId, Message } from "@/common";
import { BearerTokenGuard } from "@/infrastructure/auth";
import {
  GetActivityEventsUseCase,
  GetUserStreakUseCase,
  LogActivityEventUseCase,
  RecordStreakActivityUseCase,
} from "@/domain/game-activity/use-cases";
import {
  GetBadgeProgressUseCase,
  GetBadgesUseCase,
  GetUserBadgesUseCase,
} from "@/domain/game-badge/use-cases";
import {
  GetChallengesUseCase,
  GetUserChallengesUseCase,
  JoinChallengeUseCase,
} from "@/domain/game-challenges/use-cases";
import { GetLeaderboardUseCase } from "@/domain/game-leaderboard/use-cases";
import { GetGameProfileUseCase } from "@/domain/game-profile/use-cases";
import {
  CompleteTaskUseCase,
  GetTasksUseCase,
  GetUserTasksUseCase,
} from "@/domain/game-tasks/use-cases";
import {
  GetUserXpUseCase,
  GetXpTransactionsUseCase,
} from "@/domain/game-xp/use-cases";
import {
  CompleteTaskDto,
  GetActivityEventsDto,
  GetLeaderboardDto,
  GetXpTransactionsDto,
  JoinChallengeDto,
  LogActivityEventDto,
  RecordStreakActivityDto,
} from "../dtos";
import {
  ActivityEventResponseDto,
  GameProfileResponseDto,
  LeaderboardDetailResponseDto,
  UserStreakResponseDto,
  UserXpResponseDto,
} from "../res";

@ApiTags("Game")
@ApiExtraModels(
  GameProfileResponseDto,
  LeaderboardDetailResponseDto,
  UserXpResponseDto,
  UserStreakResponseDto,
  ActivityEventResponseDto
)
@Controller({ path: "game", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard)
export class GameController {
  constructor(
    private readonly getGameProfileUseCase: GetGameProfileUseCase,
    private readonly getUserXpUseCase: GetUserXpUseCase,
    private readonly getXpTransactionsUseCase: GetXpTransactionsUseCase,
    private readonly getUserStreakUseCase: GetUserStreakUseCase,
    private readonly recordStreakActivityUseCase: RecordStreakActivityUseCase,
    private readonly getTasksUseCase: GetTasksUseCase,
    private readonly getUserTasksUseCase: GetUserTasksUseCase,
    private readonly completeTaskUseCase: CompleteTaskUseCase,
    private readonly getBadgesUseCase: GetBadgesUseCase,
    private readonly getUserBadgesUseCase: GetUserBadgesUseCase,
    private readonly getBadgeProgressUseCase: GetBadgeProgressUseCase,
    private readonly getChallengesUseCase: GetChallengesUseCase,
    private readonly getUserChallengesUseCase: GetUserChallengesUseCase,
    private readonly joinChallengeUseCase: JoinChallengeUseCase,
    private readonly getLeaderboardUseCase: GetLeaderboardUseCase,
    private readonly logActivityEventUseCase: LogActivityEventUseCase,
    private readonly getActivityEventsUseCase: GetActivityEventsUseCase
  ) {}

  @Message("Game profile fetched successfully")
  @Get("profile")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get game profile" })
  @ApiResponse({ status: HttpStatus.OK, type: GameProfileResponseDto })
  async profile(@HttpUserId() userId: string) {
    return this.getGameProfileUseCase.execute({ user_id: userId });
  }

  @Message("User XP fetched successfully")
  @Get("xp")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get user XP" })
  @ApiResponse({ status: HttpStatus.OK, type: UserXpResponseDto })
  async xp(@HttpUserId() userId: string) {
    return this.getUserXpUseCase.execute({ user_id: userId });
  }

  @Message("XP transactions fetched successfully")
  @Get("xp/transactions")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get XP transactions" })
  @ApiResponse({ status: HttpStatus.OK })
  async transactions(
    @HttpUserId() userId: string,
    @Query() query: GetXpTransactionsDto
  ) {
    return this.getXpTransactionsUseCase.execute({
      ...query,
      user_id: userId,
    });
  }

  @Message("User streak fetched successfully")
  @Get("streak")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get user streak" })
  @ApiResponse({ status: HttpStatus.OK, type: UserStreakResponseDto })
  async streak(@HttpUserId() userId: string) {
    return this.getUserStreakUseCase.execute({ user_id: userId });
  }

  @Message("Streak updated successfully")
  @Post("streaks/record")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Record streak activity" })
  @ApiResponse({ status: HttpStatus.OK })
  async recordStreak(
    @HttpUserId() userId: string,
    @Body() payload: RecordStreakActivityDto
  ) {
    return this.recordStreakActivityUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Tasks fetched successfully")
  @Get("tasks")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List active tasks" })
  @ApiResponse({ status: HttpStatus.OK })
  async tasks() {
    return this.getTasksUseCase.execute();
  }

  @Message("User tasks fetched successfully")
  @Get("tasks/user")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List user tasks" })
  @ApiResponse({ status: HttpStatus.OK })
  async userTasks(@HttpUserId() userId: string) {
    return this.getUserTasksUseCase.execute({ user_id: userId });
  }

  @Message("Task completed successfully")
  @Post("tasks/:task_id/complete")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Complete a task" })
  @ApiResponse({ status: HttpStatus.OK })
  async completeTask(
    @HttpUserId() userId: string,
    @Param() params: CompleteTaskDto
  ) {
    return this.completeTaskUseCase.execute({
      ...params,
      user_id: userId,
    });
  }

  @Message("Badges fetched successfully")
  @Get("badges")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List active badges" })
  @ApiResponse({ status: HttpStatus.OK })
  async badges() {
    return this.getBadgesUseCase.execute();
  }

  @Message("User badges fetched successfully")
  @Get("badges/user")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List user badges" })
  @ApiResponse({ status: HttpStatus.OK })
  async userBadges(@HttpUserId() userId: string) {
    return this.getUserBadgesUseCase.execute({ user_id: userId });
  }

  @Message("Badge progress fetched successfully")
  @Get("badges/progress")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List badge progress" })
  @ApiResponse({ status: HttpStatus.OK })
  async badgeProgress(@HttpUserId() userId: string) {
    return this.getBadgeProgressUseCase.execute({ user_id: userId });
  }

  @Message("Challenges fetched successfully")
  @Get("challenges")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List active challenges" })
  @ApiResponse({ status: HttpStatus.OK })
  async challenges() {
    return this.getChallengesUseCase.execute();
  }

  @Message("User challenges fetched successfully")
  @Get("challenges/user")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List user challenges" })
  @ApiResponse({ status: HttpStatus.OK })
  async userChallenges(@HttpUserId() userId: string) {
    return this.getUserChallengesUseCase.execute({ user_id: userId });
  }

  @Message("Challenge joined successfully")
  @Post("challenges/:challenge_id/join")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Join a challenge" })
  @ApiResponse({ status: HttpStatus.OK })
  async joinChallenge(
    @HttpUserId() userId: string,
    @Param() params: JoinChallengeDto
  ) {
    return this.joinChallengeUseCase.execute({
      ...params,
      user_id: userId,
    });
  }

  @Message("Leaderboard fetched successfully")
  @Get("leaderboard")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get leaderboard" })
  @ApiResponse({ status: HttpStatus.OK, type: LeaderboardDetailResponseDto })
  async leaderboard(@Query() query: GetLeaderboardDto) {
    return this.getLeaderboardUseCase.execute(query);
  }

  @Message("Activity event logged successfully")
  @Post("events")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Log activity event" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async logEvent(
    @HttpUserId() userId: string,
    @Body() payload: LogActivityEventDto
  ) {
    return this.logActivityEventUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Activity events fetched successfully")
  @Get("events")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "List activity events" })
  @ApiResponse({ status: HttpStatus.OK, type: ActivityEventResponseDto })
  async events(
    @HttpUserId() userId: string,
    @Query() query: GetActivityEventsDto
  ) {
    return this.getActivityEventsUseCase.execute({
      ...query,
      user_id: userId,
    });
  }
}

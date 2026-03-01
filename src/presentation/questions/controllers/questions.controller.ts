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
import { Message, RequireRoles, RequireSubscription, Role } from "@/common";
import {
  BearerTokenGuard,
  RolesGuard,
  SubscriptionGuard,
} from "@/infrastructure/auth";
import {
  CreateQuestionUseCase,
  GetQuestionsUseCase,
  GetQuestionUseCase,
  UpdateQuestionUseCase,
  DeleteQuestionUseCase,
} from "@/domain/questions/use-cases";
import {
  CreateQuestionDto,
  UpdateQuestionDto,
  GetQuestionsDto,
  GetQuestionDto,
  DeleteQuestionDto,
} from "../dtos";

@ApiTags("Questions")
@Controller({ path: "questions", version: "1" })
@ApiBearerAuth("JWT-auth")
export class QuestionsController {
  constructor(
    private readonly createQuestionUseCase: CreateQuestionUseCase,
    private readonly getQuestionsUseCase: GetQuestionsUseCase,
    private readonly getQuestionUseCase: GetQuestionUseCase,
    private readonly updateQuestionUseCase: UpdateQuestionUseCase,
    private readonly deleteQuestionUseCase: DeleteQuestionUseCase
  ) {}

  @Message("Question created successfully")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Create a new Question",
    description: "Allows an admin to create a new Question in the system.",
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Question created successfully",
  })
  async create(@Body() payload: CreateQuestionDto): Promise<any> {
    return await this.createQuestionUseCase.execute(payload);
  }

  @Message("Questions fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "Get Questions",
    description: "Retrieve questions with optional filters.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Questions fetched successfully",
  })
  async get(@Query() query: GetQuestionsDto): Promise<any> {
    return await this.getQuestionsUseCase.execute(query);
  }

  @Message("Question fetched successfully")
  @Get(":question_id")
  @HttpCode(HttpStatus.OK)
  @RequireSubscription()
  @UseGuards(BearerTokenGuard, RolesGuard, SubscriptionGuard)
  @ApiOperation({
    summary: "Get a Question (Premium)",
    description: "Retrieve a single question by ID (subscription required).",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Question fetched successfully",
  })
  async getOne(@Param() payload: GetQuestionDto): Promise<any> {
    return await this.getQuestionUseCase.execute(payload);
  }

  @Message("Question updated successfully")
  @Patch(":question_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Update a Question",
    description: "Allows an admin to update a Question.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Question updated successfully",
  })
  async update(@Body() payload: UpdateQuestionDto): Promise<any> {
    return await this.updateQuestionUseCase.execute(payload);
  }

  @Message("Question deleted successfully")
  @Delete(":question_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Delete a Question",
    description: "Allows an admin to permanently delete a Question.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Question deleted successfully",
  })
  async delete(@Param() payload: DeleteQuestionDto): Promise<any> {
    return await this.deleteQuestionUseCase.execute(payload);
  }
}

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
import { HttpUserId, Message, RequireSubscription } from "@/common";
import { BearerTokenGuard, SubscriptionGuard } from "@/infrastructure/auth";
import {
  DeleteUserAnswerUseCase,
  GetUserAnswerUseCase,
  GetUserAnswersUseCase,
  SubmitUserAnswerUseCase,
  UpdateUserAnswerUseCase,
} from "@/domain/user-answers/use-cases";
import {
  DeleteUserAnswerDto,
  GetUserAnswerDto,
  GetUserAnswersDto,
  SubmitUserAnswerDto,
  UpdateUserAnswerDto,
} from "../dtos";

@ApiTags("User Answers")
@Controller({ path: "user-answers", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, SubscriptionGuard)
@RequireSubscription()
export class UserAnswersController {
  constructor(
    private readonly submitUserAnswerUseCase: SubmitUserAnswerUseCase,
    private readonly getUserAnswersUseCase: GetUserAnswersUseCase,
    private readonly getUserAnswerUseCase: GetUserAnswerUseCase,
    private readonly updateUserAnswerUseCase: UpdateUserAnswerUseCase,
    private readonly deleteUserAnswerUseCase: DeleteUserAnswerUseCase
  ) {}

  @Message("Answer submitted successfully")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Submit an answer" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async submit(
    @Body() payload: SubmitUserAnswerDto,
    @HttpUserId() userId: string
  ) {
    return this.submitUserAnswerUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Answers fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get current user's answers" })
  @ApiResponse({ status: HttpStatus.OK })
  async getAnswers(
    @Query() query: GetUserAnswersDto,
    @HttpUserId() userId: string
  ) {
    return this.getUserAnswersUseCase.execute({
      ...query,
      user_id: userId,
    });
  }

  @Message("Answer fetched successfully")
  @Get(":answer_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get a single answer" })
  @ApiResponse({ status: HttpStatus.OK })
  async getAnswer(
    @Param() payload: GetUserAnswerDto,
    @HttpUserId() userId: string
  ) {
    return this.getUserAnswerUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Answer updated successfully")
  @Patch(":answer_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Update an answer" })
  @ApiResponse({ status: HttpStatus.OK })
  async update(
    @Body() payload: UpdateUserAnswerDto,
    @HttpUserId() userId: string
  ) {
    return this.updateUserAnswerUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Answer deleted successfully")
  @Delete(":answer_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete an answer" })
  @ApiResponse({ status: HttpStatus.OK })
  async delete(
    @Param() payload: DeleteUserAnswerDto,
    @HttpUserId() userId: string
  ) {
    return this.deleteUserAnswerUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }
}

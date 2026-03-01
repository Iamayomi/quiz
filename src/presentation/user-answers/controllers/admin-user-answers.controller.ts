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
  DeleteUserAnswerUseCase,
  GetUserAnswerUseCase,
  GetUserAnswersUseCase,
  SubmitUserAnswerUseCase,
  UpdateUserAnswerUseCase,
} from "@/domain/user-answers/use-cases";
import {
  AdminGetUserAnswersDto,
  DeleteUserAnswerDto,
  GetUserAnswerDto,
  SubmitUserAnswerDto,
  UpdateUserAnswerDto,
} from "../dtos";

@ApiTags("Admin User Answers")
@Controller({ path: "admin/user-answers", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard, RolesGuard)
@RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
export class AdminUserAnswersController {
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
  @ApiOperation({ summary: "(Admin) Submit an answer" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async submit(@Body() payload: SubmitUserAnswerDto) {
    return this.submitUserAnswerUseCase.execute({
      ...payload,
      is_admin: true,
    });
  }

  @Message("Answers fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Get answers" })
  @ApiResponse({ status: HttpStatus.OK })
  async getAnswers(@Query() query: AdminGetUserAnswersDto) {
    return this.getUserAnswersUseCase.execute(query);
  }

  @Message("Answer fetched successfully")
  @Get(":answer_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Get an answer" })
  @ApiResponse({ status: HttpStatus.OK })
  async getAnswer(@Param() payload: GetUserAnswerDto) {
    return this.getUserAnswerUseCase.execute(payload);
  }

  @Message("Answer updated successfully")
  @Patch(":answer_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Update an answer" })
  @ApiResponse({ status: HttpStatus.OK })
  async update(@Body() payload: UpdateUserAnswerDto) {
    return this.updateUserAnswerUseCase.execute({
      ...payload,
      is_admin: true,
    });
  }

  @Message("Answer deleted successfully")
  @Delete(":answer_id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "(Admin) Delete an answer" })
  @ApiResponse({ status: HttpStatus.OK })
  async delete(@Param() payload: DeleteUserAnswerDto) {
    return this.deleteUserAnswerUseCase.execute(payload);
  }
}

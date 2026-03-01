import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { BearerTokenGuard } from "@/infrastructure/auth";
import { ApiResponseDto, HttpUserId, Message, StructuredLogger } from "@/common";
import {
  SendAsistantMessageUseCase,
  GetAsistantSessionsUseCase,
  GetAsistantSessionMessagesUseCase,
  UploadAsistantAssetUseCase,
  GetAsistantSettingsUseCase,
  UpdateAsistantSettingsUseCase,
  SubmitAsistantFeedbackUseCase,
} from "@/domain/asistant/use-cases";
import {
  SendAsistantMessageDto,
  GetAsistantSessionsDto,
  UpdateAsistantSettingsDto,
  SubmitAsistantFeedbackDto,
  UploadAsistantAssetDto,
} from "../dtos";
import {
  GetAsistantSessionMessagesApiResponseDto,
  GetAsistantSessionsApiResponseDto,
  GetAsistantSettingsApiResponseDto,
  SendAsistantMessageApiResponseDto,
  SubmitAsistantFeedbackApiResponseDto,
  UpdateAsistantSettingsApiResponseDto,
  UploadAsistantAssetApiResponseDto,
  GetAsistantSessionMessagesResponseDto,
  GetAsistantSessionsResponseDto,
  GetAsistantSettingsResponseDto,
  SendAsistantMessageResponseDto,
  SubmitAsistantFeedbackResponseDto,
  UpdateAsistantSettingsResponseDto,
  UploadAsistantAssetResponseDto,
} from "../res";
import {
  GetAsistantSessionMessagesResponse,
  GetAsistantSessionsResponse,
  SendAsistantMessageResponse,
} from "@/domain/asistant";

@ApiTags("Asistant")
@ApiExtraModels(
  ApiResponseDto,
  SendAsistantMessageApiResponseDto,
  GetAsistantSessionsApiResponseDto,
  GetAsistantSessionMessagesApiResponseDto,
  UploadAsistantAssetApiResponseDto,
  GetAsistantSettingsApiResponseDto,
  UpdateAsistantSettingsApiResponseDto,
  SubmitAsistantFeedbackApiResponseDto,
  SendAsistantMessageResponseDto,
  GetAsistantSessionsResponseDto,
  GetAsistantSessionMessagesResponseDto,
  GetAsistantSettingsResponseDto,
  UpdateAsistantSettingsResponseDto,
  SubmitAsistantFeedbackResponseDto,
  UploadAsistantAssetResponseDto
)
@Controller({ path: "asistant", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard)
export class AsistantController {
  private readonly logger = new StructuredLogger(AsistantController.name);

  constructor(
    private readonly sendAsistantMessageUseCase: SendAsistantMessageUseCase,
    private readonly getAsistantSessionsUseCase: GetAsistantSessionsUseCase,
    private readonly getAsistantSessionMessagesUseCase: GetAsistantSessionMessagesUseCase,
    private readonly uploadAsistantAssetUseCase: UploadAsistantAssetUseCase,
    private readonly getAsistantSettingsUseCase: GetAsistantSettingsUseCase,
    private readonly updateAsistantSettingsUseCase: UpdateAsistantSettingsUseCase,
    private readonly submitAsistantFeedbackUseCase: SubmitAsistantFeedbackUseCase
  ) {}

  @Message("Asistant response generated successfully")
  @Post("chat")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Send a message to Asistant" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: SendAsistantMessageApiResponseDto,
  })
  async chat(
    @HttpUserId() userId: string,
    @Body() payload: SendAsistantMessageDto
  ): Promise<SendAsistantMessageResponse> {
    this.logger.info("Asistant chat requested", {
      user_id: userId,
      session_id: payload.session_id ?? null,
      subject_id: payload.subject_id ?? null,
      attachments: payload.attachments?.length ?? 0,
      model: payload.model ?? "default",
      message_length: payload.message?.length ?? 0,
      temperature: payload.temperature ?? null,
    });
    return await this.sendAsistantMessageUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Asistant sessions fetched successfully")
  @Get("sessions")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get Asistant chat history" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: GetAsistantSessionsApiResponseDto,
  })
  async sessions(
    @HttpUserId() userId: string,
    @Query() query: GetAsistantSessionsDto
  ): Promise<GetAsistantSessionsResponse> {
    this.logger.info("Asistant sessions requested", {
      user_id: userId,
      page: query.page ?? null,
      limit: query.limit ?? null,
    });
    return await this.getAsistantSessionsUseCase.execute({
      user_id: userId,
      page: query.page,
      limit: query.limit,
    });
  }

  @Message("Asistant session messages fetched successfully")
  @Get("sessions/:session_id/messages")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get Asistant session messages" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: GetAsistantSessionMessagesApiResponseDto,
  })
  async sessionMessages(
    @HttpUserId() userId: string,
    @Param("session_id") sessionId: string,
    @Query() query: GetAsistantSessionsDto
  ): Promise<GetAsistantSessionMessagesResponse> {
    this.logger.info("Asistant session messages requested", {
      user_id: userId,
      session_id: sessionId,
      page: query.page ?? null,
      limit: query.limit ?? null,
    });
    return await this.getAsistantSessionMessagesUseCase.execute({
      user_id: userId,
      session_id: sessionId,
      page: query.page,
      limit: query.limit,
    });
  }

  @Message("Asistant asset uploaded successfully")
  @Post("assets")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Upload Asistant asset" })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: UploadAsistantAssetApiResponseDto,
  })
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_, file, cb) => {
        if (
          !file.mimetype.startsWith("image/") &&
          file.mimetype !== "application/pdf"
        ) {
          return cb(new Error("Only image or PDF files allowed"), false);
        }
        cb(null, true);
      },
    })
  )
  async uploadAsset(
    @HttpUserId() userId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() payload: UploadAsistantAssetDto
  ) {
    this.logger.info("Asistant asset upload requested", {
      user_id: userId,
      session_id: payload.session_id ?? null,
      file_size: file?.size ?? null,
      file_type: file?.mimetype ?? null,
      original_name: file?.originalname ?? null,
    });
    return this.uploadAsistantAssetUseCase.execute({
      ...payload,
      user_id: userId,
      file,
    });
  }

  @Message("Asistant settings fetched successfully")
  @Get("settings")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get Asistant settings" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: GetAsistantSettingsApiResponseDto,
  })
  async settings(@HttpUserId() userId: string) {
    this.logger.info("Asistant settings requested", { user_id: userId });
    return this.getAsistantSettingsUseCase.execute(userId);
  }

  @Message("Asistant settings updated successfully")
  @Patch("settings")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Update Asistant settings" })
  @ApiResponse({
    status: HttpStatus.OK,
    type: UpdateAsistantSettingsApiResponseDto,
  })
  async updateSettings(
    @HttpUserId() userId: string,
    @Body() payload: UpdateAsistantSettingsDto
  ) {
    this.logger.info("Asistant settings update requested", {
      user_id: userId,
      auto_learn: payload.auto_learn ?? null,
      collect_feedback: payload.collect_feedback ?? null,
      confidence_threshold: payload.confidence_threshold ?? null,
    });
    return this.updateAsistantSettingsUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Feedback submitted successfully")
  @Post("feedback")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Submit feedback for Asistant response" })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: SubmitAsistantFeedbackApiResponseDto,
  })
  async submitFeedback(
    @HttpUserId() userId: string,
    @Body() payload: SubmitAsistantFeedbackDto
  ) {
    this.logger.info("Asistant feedback submitted", {
      user_id: userId,
      message_id: payload.message_id,
      rating: payload.rating,
      comment_length: payload.comment?.length ?? 0,
    });
    return this.submitAsistantFeedbackUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }
}

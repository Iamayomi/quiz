import { ApiProperty } from "@nestjs/swagger";
import { ApiResponseDto } from "@/common";
import {
  AdminAsistantDashboardResponseDto,
  GetAsistantSessionMessagesResponseDto,
  GetAsistantSessionsResponseDto,
  GetAsistantSettingsResponseDto,
  SendAsistantMessageResponseDto,
  SubmitAsistantFeedbackResponseDto,
  UpdateAsistantSettingsResponseDto,
  UploadAsistantAssetResponseDto,
} from "./asistant.response.dto";

export class SendAsistantMessageApiResponseDto extends ApiResponseDto<SendAsistantMessageResponseDto> {
  @ApiProperty({ type: SendAsistantMessageResponseDto })
  data: SendAsistantMessageResponseDto;
}

export class GetAsistantSessionsApiResponseDto extends ApiResponseDto<GetAsistantSessionsResponseDto> {
  @ApiProperty({ type: GetAsistantSessionsResponseDto })
  data: GetAsistantSessionsResponseDto;
}

export class GetAsistantSessionMessagesApiResponseDto extends ApiResponseDto<GetAsistantSessionMessagesResponseDto> {
  @ApiProperty({ type: GetAsistantSessionMessagesResponseDto })
  data: GetAsistantSessionMessagesResponseDto;
}

export class UploadAsistantAssetApiResponseDto extends ApiResponseDto<UploadAsistantAssetResponseDto> {
  @ApiProperty({ type: UploadAsistantAssetResponseDto })
  data: UploadAsistantAssetResponseDto;
}

export class GetAsistantSettingsApiResponseDto extends ApiResponseDto<GetAsistantSettingsResponseDto> {
  @ApiProperty({ type: GetAsistantSettingsResponseDto })
  data: GetAsistantSettingsResponseDto;
}

export class UpdateAsistantSettingsApiResponseDto extends ApiResponseDto<UpdateAsistantSettingsResponseDto> {
  @ApiProperty({ type: UpdateAsistantSettingsResponseDto })
  data: UpdateAsistantSettingsResponseDto;
}

export class SubmitAsistantFeedbackApiResponseDto extends ApiResponseDto<SubmitAsistantFeedbackResponseDto> {
  @ApiProperty({ type: SubmitAsistantFeedbackResponseDto })
  data: SubmitAsistantFeedbackResponseDto;
}

export class AdminAsistantDashboardApiResponseDto extends ApiResponseDto<AdminAsistantDashboardResponseDto> {
  @ApiProperty({ type: AdminAsistantDashboardResponseDto })
  data: AdminAsistantDashboardResponseDto;
}

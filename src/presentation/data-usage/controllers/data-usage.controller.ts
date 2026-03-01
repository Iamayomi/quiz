import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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
import { HttpUserId, Message } from "@/common";
import { BearerTokenGuard } from "@/infrastructure/auth";
import {
  GetDataUsageSummaryUseCase,
  RecordDataUsageUseCase,
} from "@/domain/data-usage/use-cases";
import { GetDataUsageDto, RecordDataUsageDto } from "../dtos";

@ApiTags("Data Usage")
@Controller({ path: "data-usage", version: "1" })
@ApiBearerAuth("JWT-auth")
@UseGuards(BearerTokenGuard)
export class DataUsageController {
  constructor(
    private readonly recordDataUsageUseCase: RecordDataUsageUseCase,
    private readonly getDataUsageSummaryUseCase: GetDataUsageSummaryUseCase
  ) {}

  @Message("Data usage recorded successfully")
  @Post("events")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Record data usage event" })
  @ApiResponse({ status: HttpStatus.CREATED })
  async record(
    @Body() payload: RecordDataUsageDto,
    @HttpUserId() userId: string
  ) {
    return this.recordDataUsageUseCase.execute({
      ...payload,
      user_id: userId,
    });
  }

  @Message("Data usage fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get data usage summary" })
  @ApiResponse({ status: HttpStatus.OK })
  async summary(@Query() query: GetDataUsageDto, @HttpUserId() userId: string) {
    return this.getDataUsageSummaryUseCase.execute({
      ...query,
      user_id: userId,
    });
  }
}

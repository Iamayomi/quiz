
import { StructuredLogger } from '@/common';
import { CheckHealthUseCase } from '@/domain/health/use-cases/check-health.use-case';
import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';


@ApiTags("Health")
@Controller({ path: "health", version: "1" })
export class HealthController {
  private readonly logger = new StructuredLogger(HealthController.name);


  constructor(
    private readonly checkHealthUseCase: CheckHealthUseCase,
    private readonly watchHealthUseCase: CheckHealthUseCase,
  ) { }

  @Get("check")
  @ApiOperation({ summary: "Check health of the service" })
  @HttpCode(HttpStatus.OK)
  async check(): Promise<any> {
    this.logger.info('Health check requested');
    return await this.checkHealthUseCase.execute();
  }

  @Get("watch")
  @ApiOperation({ summary: "Watch health of the service" })
  @HttpCode(HttpStatus.OK)
  async watch(): Promise<any> {
    this.logger.info('Health watch requested');
    return await this.watchHealthUseCase.execute();
  }
}

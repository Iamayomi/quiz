import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HEALTH_CONSTANTS, HEALTH_MESSAGES } from "@/common";
import type { EnvironmentConfig } from "@/config";
import type {
  HealthWatchStatus,
  ServiceStatus,
} from "../interfaces/health.interface";

@Injectable()
export class WatchHealthUseCase {
  private readonly logger = new Logger(WatchHealthUseCase.name);

  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>
  ) {}

  async execute(): Promise<HealthWatchStatus> {
    const appConfig = this.configService.get("app", { infer: true });
    const status: ServiceStatus = "SERVING";

    const healthStatus: HealthWatchStatus = {
      status,
      message: HEALTH_MESSAGES.SERVICE_ALIVE,
      timestamp: new Date().toISOString(),
      app_name: appConfig?.app_name ?? HEALTH_CONSTANTS.APP_NAME,
      version: appConfig?.app_version ?? HEALTH_CONSTANTS.DEFAULT_VERSION,
      environment: appConfig?.node_env ?? HEALTH_CONSTANTS.DEFAULT_ENVIRONMENT,
      uptimeSec: Math.round(process.uptime()),
    };

    this.logger.log(`Health watch completed: ${status}`);
    return healthStatus;
  }
}

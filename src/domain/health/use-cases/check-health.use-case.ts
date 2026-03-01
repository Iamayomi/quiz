import { Inject, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { sql } from "drizzle-orm";
import { HEALTH_CONSTANTS, HEALTH_MESSAGES } from "@/common";
import { DRIZZLE_DB, type EnvironmentConfig } from "@/config";
import type { DrizzleDb } from "@/infrastructure/database/database.types";
import type {
  HealthCheckResult,
  HealthCheckStatus,
  HealthStatus,
  ServiceStatus,
} from "../interfaces/health.interface";

/**
 * Use case for checking health status of the service.
 * This includes checks for database connectivity and memory usage.
 * The health status is categorized as "SERVING", "NOT_SERVING", or "SERVING_WITH_ISSUES" based on the results of the checks.
 */
@Injectable()
export class CheckHealthUseCase {
  private readonly logger = new Logger(CheckHealthUseCase.name);

  constructor(
    @Inject(DRIZZLE_DB) private readonly db: DrizzleDb,
    private readonly configService: ConfigService<EnvironmentConfig>
  ) {}

  async execute(): Promise<HealthStatus> {
    const appConfig = this.configService.get("app", { infer: true });
    const healthConfig = this.configService.get("health", { infer: true });
    const timeoutMs =
      healthConfig?.timeout ?? HEALTH_CONSTANTS.HEALTH_CHECK_TIMEOUT;

    const [database, memory] = await Promise.all([
      this.checkDatabase(timeoutMs),
      Promise.resolve(this.checkMemory()),
    ]);

    const checks = { database, memory };
    const statuses = Object.values(checks).map(check => check.status);
    const hasUnhealthy = statuses.includes("unhealthy");
    const hasWarning = statuses.includes("warning");

    const status: ServiceStatus = hasUnhealthy ? "NOT_SERVING" : "SERVING";
    const message = hasUnhealthy
      ? HEALTH_MESSAGES.SERVICE_NOT_READY
      : hasWarning
        ? HEALTH_MESSAGES.SERVICE_HAS_ISSUES
        : HEALTH_MESSAGES.SERVICE_HEALTHY;

    const healthStatus: HealthStatus = {
      status,
      message,
      timestamp: new Date().toISOString(),
      app_name: appConfig?.app_name ?? HEALTH_CONSTANTS.APP_NAME,
      version: appConfig?.app_version ?? HEALTH_CONSTANTS.DEFAULT_VERSION,
      environment: appConfig?.node_env ?? HEALTH_CONSTANTS.DEFAULT_ENVIRONMENT,
      uptimeSec: Math.round(process.uptime()),
      checks,
    };

    if (hasUnhealthy) {
      this.logger.error(`Health check failed: ${status}`);
    } else if (hasWarning) {
      this.logger.warn(`Health check warning: ${status}`);
    } else {
      this.logger.log(`Health check completed: ${status}`);
    }

    return healthStatus;
  }

  private async checkDatabase(timeoutMs: number): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      await this.withTimeout(
        this.db.execute(sql`SELECT 1`),
        timeoutMs,
        "Database health check"
      );
      return {
        status: "healthy",
        details: {
          connected: true,
          latencyMs: Date.now() - start,
        },
      };
    } catch (error) {
      return {
        status: "unhealthy",
        details: {
          connected: false,
          latencyMs: Date.now() - start,
          error: (error as Error).message,
        },
      };
    }
  }

  private checkMemory(): HealthCheckResult {
    const memUsage = process.memoryUsage();
    const heapUsedRatio =
      memUsage.heapTotal > 0 ? memUsage.heapUsed / memUsage.heapTotal : 0;

    const status: HealthCheckStatus =
      heapUsedRatio < 0.7
        ? "healthy"
        : heapUsedRatio < 0.85
          ? "warning"
          : "unhealthy";

    return {
      status,
      details: {
        rssMB: Math.round(memUsage.rss / 1024 / 1024),
        heapTotalMB: Math.round(memUsage.heapTotal / 1024 / 1024),
        heapUsedMB: Math.round(memUsage.heapUsed / 1024 / 1024),
        externalMB: Math.round(memUsage.external / 1024 / 1024),
        heapUsedPercent: Math.round(heapUsedRatio * 100),
      },
    };
  }

  private async withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number,
    label: string
  ): Promise<T> {
    let timeout: NodeJS.Timeout | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeout = setTimeout(() => {
        reject(new Error(`${label} timed out after ${timeoutMs}ms`));
      }, timeoutMs);
    });

    try {
      return await Promise.race([promise, timeoutPromise]);
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }
}

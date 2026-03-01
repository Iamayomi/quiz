import {
  Global,
  Logger,
  Module,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EnvironmentConfig } from "../config";

/**
 * Main Bootstrap Module
 * Lightweight bootstrap for Elevot API Service
 */
@Global()
@Module({
  providers: [
    {
      provide: ConfigService,
      useClass: ConfigService,
    },
  ],
  exports: [ConfigService],
})
export class MainBootstrapModule implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MainBootstrapModule.name);

  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>
  ) { }

  /**
   * Module initialization
   */
  async onModuleInit(): Promise<void> {
    this.logger.log("Initializing Elevot App API...");

    try {
      await this.initializeConfiguration();
      this.logger.log("Elevot App API initialization completed successfully");
    } catch (error) {
      this.logger.error("Elevot App API initialization failed:", error);
      throw error;
    }
  }

  /**
   * Module destruction
   */
  async onModuleDestroy(): Promise<void> {
    this.logger.log("🛑 Shutting down Elevot App API...");
    this.logger.log("Elevot App API shutdown completed successfully");
  }

  /**
   * Initialize application configuration
   */
  private async initializeConfiguration(): Promise<void> {
    this.logger.log("⚙️ Initializing configuration...");

    const port = process.env.PORT || 3000;
    const nodeEnv = process.env.NODE_ENV || "development";

    this.logger.log(`Elevot App API...`);
    this.logger.log(`🌍 Environment: ${nodeEnv}`);
    this.logger.log(`🔌 Port: ${port}`);
  }

  /**
   * Get application startup summary
   */
  getStartupSummary(): {
    // service: string;
    environment: string;
    port: number;
  } {
    const port = Number(process.env.PORT) || 3000;
    const nodeEnv = process.env.NODE_ENV || "development";

    return {
      // service: "",
      environment: nodeEnv,
      port,
    };
  }
}

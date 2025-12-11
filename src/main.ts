import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";
import { ApplicationBootstrap } from "./bootstrap/application.bootstrap";

/**
 * Bootstrap the Elevot API Service application
 * Lightweight entry point that delegates to bootstrap services
 */
async function bootstrap() {
  const logger = new Logger("Main");

  try {
    // Create NestJS application
    const app = await NestFactory.create(AppModule, {
      logger: ["log", "error", "warn", "debug", "verbose"],
    });

    // Get the application bootstrap service from DI container
    const applicationBootstrap = app.get(ApplicationBootstrap);

    // console.log(applicationBootstrap);

    // Initialize application
    await applicationBootstrap.initialize(app);

    // Start application
    await applicationBootstrap.start(app);
  } catch (error) {
    logger.error("Failed to start Elevot API Service:", error);
    process.exit(1);
  }
}

// Start the application
bootstrap().catch(error => {
  Logger.error("Bootstrap failed:", error);
  process.exit(1);
});

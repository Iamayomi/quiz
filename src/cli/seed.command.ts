import { NestFactory } from "@nestjs/core";
import { Logger } from "@nestjs/common";
import { SeedCliModule } from "./seed.module";
import { SeederService } from "../infrastructure/database/seeding/seeder.service";

/**
 * Database Seeding CLI Command
 *
 * Seeds the database with service catalog data.
 *
 * Usage:
 *   npm run seed                        # Seed database (skip if data exists)
 *   npm run seed -- --force             # Force reseed (clear existing data)
 *   FORCE_RESEED=true npm run seed      # Force via environment variable
 *   NODE_ENV=local npm run seed         # Seed in local env
 */
async function bootstrap() {
  const logger = new Logger("SeedCommand");

  try {
    // Check for --force flag
    const forceFlag = process.argv.includes("--force");

    // Check environment - only allow seeding in local/development
    const nodeEnv = process.env.NODE_ENV?.toLowerCase() || "development";
    if (nodeEnv !== "local" && nodeEnv !== "development") {
      logger.error("");
      logger.error(
        "═══════════════════════════════════════════════════════════"
      );
      logger.error("❌ SEEDING BLOCKED - Not in development environment");
      logger.error(
        "═══════════════════════════════════════════════════════════"
      );
      logger.error("");
      logger.error(`Current environment: ${nodeEnv}`);
      logger.error(
        "Seeding is only allowed in NODE_ENV=local or NODE_ENV=development"
      );
      logger.error("");
      logger.error("To seed locally:");
      logger.error("  NODE_ENV=local npm run seed");
      logger.error("");
      process.exit(1);
    }

    logger.log("");
    logger.log("═══════════════════════════════════════════════════════════");
    logger.log("🚀 Elevot - Database Seeding CLI");
    logger.log("═══════════════════════════════════════════════════════════");
    logger.log(`Environment: ${nodeEnv}`);
    if (forceFlag) {
      logger.log("Mode: FORCE RESEED (--force flag detected)");
    }
    logger.log("");

    // Create NestJS application context
    const app = await NestFactory.createApplicationContext(SeedCliModule, {
      logger: ["log", "error", "warn"],
    });

    // Get seeder service
    const seederService = app.get(SeederService);

    // Run seeding (with force flag if provided)
    await seederService.seed(forceFlag);

    // Close application
    await app.close();

    logger.log("");
    logger.log("✅ Seeding command completed successfully");
    logger.log("");
    process.exit(0);
  } catch (error) {
    logger.error("");
    logger.error("═══════════════════════════════════════════════════════════");
    logger.error("❌ SEEDING COMMAND FAILED");
    logger.error("═══════════════════════════════════════════════════════════");
    logger.error("", error);
    logger.error("");
    process.exit(1);
  }
}

bootstrap();

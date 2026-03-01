import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DatabaseCleaner } from "./cleaners";
import { SeederService } from "./seeder.service";
import { InfrastructureModule } from "@/infrastructure/infrastructure.module";

/**
 * Seeding Module
 *
 * Provides database seeding services for development and testing.
 * Import this module in your CLI commands or testing modules.
 */
@Module({
  imports: [ConfigModule, InfrastructureModule],
  providers: [DatabaseCleaner, SeederService],
  exports: [SeederService],
})
export class SeedingModule { }

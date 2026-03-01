import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { configurationFactory } from "../config/configuration.factory";
import { DatabaseModule } from "../infrastructure/database/database.module";
import { SeedingModule } from "@/infrastructure/database/seeding/seeding.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configurationFactory],
      isGlobal: true,
      envFilePath: [".env.local", ".env"],
    }),
    DatabaseModule,
    SeedingModule,
  ],
})
export class SeedCliModule { }

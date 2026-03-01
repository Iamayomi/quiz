import { StructuredLogger } from "@/common";
import type { DrizzleDb } from "../../database.types";

export abstract class BaseSeeder {
  protected readonly logger: StructuredLogger;

  constructor(
    protected readonly db: DrizzleDb,
    context: string
  ) {
    this.logger = new StructuredLogger(context);
  }

  /**
   * Run the seeder logic
   */
  abstract run(): Promise<void>;
}

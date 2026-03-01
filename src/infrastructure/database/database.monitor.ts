import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common";

/**
 * Database Monitor - tracks failures and recoveries
 */
@Injectable()
export class DatabaseMonitor {
  private failureCount = 0;
  private readonly logger = new StructuredLogger(DatabaseMonitor.name);

  onFailure(error: unknown) {
    this.failureCount++;
    this.logger.debug(`Connection failure #${this.failureCount}`, error);

    if (this.failureCount === 3) {
      this.sendAlert();
    }
  }

  onRecovery() {
    if (this.failureCount > 0) {
      this.logger.warn(
        `Database recovered after ${this.failureCount} failures`
      );
      this.failureCount = 0;
    }
  }

  private sendAlert() {
    this.logger.warn("🚨 Database connection unstable - threshold reached");
  }
}

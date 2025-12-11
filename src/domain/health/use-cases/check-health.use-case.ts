import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class CheckHealthUseCase {
  private readonly logger = new Logger(CheckHealthUseCase.name);

  async execute(): Promise<any> {
    const healthStatus = {
      status: 'SERVING',
      timestamp: new Date().toISOString(),
      app_name: 'elevot',
      version: '1.0.0',
      checks: {
        database: await this.checkDatabase(),
        memory: this.checkMemory(),
      },
    };

    this.logger.log(`Health check completed: ${healthStatus.status}`);
    return healthStatus;
  }

  private async checkDatabase(): Promise<{ status: string; details: any }> {
    try {
      // Sample database check - shows pattern for newcomers
      return {
        status: 'healthy',
        details: {
          connected: true,
          responseTime: Math.floor(Math.random() * 10) + 'ms',
        },
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: { error: (error as Error).message },
      };
    }
  }


  private checkMemory(): { status: string; details: any } {
    const memUsage = process.memoryUsage();
    const memUsageMB = {
      rss: Math.round(memUsage.rss / 1024 / 1024),
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
      external: Math.round(memUsage.external / 1024 / 1024),
    };

    return {
      status: memUsageMB.heapUsed < 500 ? 'healthy' : 'warning',
      details: memUsageMB,
    };
  }
}

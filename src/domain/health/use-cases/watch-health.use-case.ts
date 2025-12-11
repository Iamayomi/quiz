import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class WatchHealthUseCase {
  private readonly logger = new Logger(WatchHealthUseCase.name);

  async execute(): Promise<any> {
    return {
      status: 'SERVING',
      message: 'Health monitoring active',
      timestamp: new Date().toISOString(),
    };
  }
}

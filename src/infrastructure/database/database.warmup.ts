import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { StructuredLogger } from '../../common/logging/structured-logger';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '@/config';
import * as schema from './schema';


/**
 * Database Warmup Service
 *
 * Ensures database connection is ready and warmed up at application startup.
 * This prevents cold start delays on first API requests.
 */
@Injectable()
export class DatabaseWarmup implements OnModuleInit {
    private readonly logger = new StructuredLogger(DatabaseWarmup.name);

    constructor(
        @Inject('DRIZZLE')
        private readonly db: NodePgDatabase<typeof schema>,
    ) { }

    async onModuleInit() {
        try {
            this.logger.info('Starting database connection warmup...');
            const startTime = Date.now();

            // Test connection
            await this.db.execute('SELECT 1');

            // Warm up common queries
            // await Promise.all([
            //     this.db.execute(
            //         'SELECT COUNT(*) FROM users WHERE status = ACTIVE',
            //     ),
            //     this.db.execute(
            //         'SELECT COUNT(*) FROM users WHERE status = ACTIVE',
            //     ),
            // ]);

            const duration = Date.now() - startTime;
            this.logger.info('Database connection warmup completed', {
                duration_ms: duration,
            });
        } catch (error) {
            this.logger.error(
                'Database warmup failed',
                error instanceof Error ? error : new Error(String(error)),
            );
            // Don't throw - let app start even if warmup fails
        }
    }
}

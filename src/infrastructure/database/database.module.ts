
import { Global, Inject, Module, OnModuleDestroy } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { DATABASE_POOL, DRIZZLE_DB, EnvironmentConfig } from '@/config';
import { StructuredLogger } from '@/common';
import { DatabaseMonitor } from './database.monitor';
import { DatabaseWarmup } from './database.warmup';
import * as schema from './schema';


@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    DatabaseMonitor,
    DatabaseWarmup,
    {
      provide: DATABASE_POOL,
      useFactory: (config: ConfigService<EnvironmentConfig>, monitor: DatabaseMonitor) => {
        const db = config.get('database', { infer: true });
        if (!db?.uri) throw new Error('DATABASE_URL not defined');

        const pool = new Pool({
          connectionString: db.uri,
          max: db.max_pool_size,
          min: db.min_pool_size,
          idleTimeoutMillis: db.idle_timeout_ms,
          connectionTimeoutMillis: db.connect_timeout_ms,
          // statement_timeout: db.pool.statementTimeoutMs,
          // idle_in_transaction_session_timeout: db.pool.idleTransactionTimeoutMs,
          // ssl: db.pool.ssl,
        });

        pool.on('error', (err) => monitor.onFailure(err));
        pool.on('connect', () => monitor.onRecovery());

        return pool;
      },
      inject: [ConfigService, DatabaseMonitor],
    },
    {
      provide: 'DRIZZLE',
      useFactory: (pool: Pool) =>
        drizzle(pool, {
          schema,
          logger: process.env.NODE_ENV === 'development',
        }),
      inject: [DATABASE_POOL],
    },
  ],
  exports: ['DRIZZLE'],
})
export class DatabaseModule implements OnModuleDestroy {
  private readonly logger = new StructuredLogger(DatabaseModule.name);

  constructor(
    @Inject(DATABASE_POOL) private readonly pool: Pool,
  ) { }

  async onModuleDestroy() {
    this.logger.error('Shutting down PostgreSQL pool...');
    await this.pool.end();
    this.logger.info('PostgreSQL pool closed');
  }
}

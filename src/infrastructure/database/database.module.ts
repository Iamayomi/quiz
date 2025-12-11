
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import * as schema from './schema';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'DATABASE_POOL',
      useFactory: (config: ConfigService) => {
        const pool = new Pool({
          connectionString: config.getOrThrow('DATABASE_URL'),
          max: 20,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 10000,
          // Optional: SSL for Neon, Supabase, Railway
          ssl:
            process.env.NODE_ENV === 'production'
              ? { rejectUnauthorized: false }
              : false,
        });

        // Graceful shutdown
        process.on('SIGINT', async () => {
          await pool.end();
          process.exit(0);
        });

        return pool;
      },
      inject: [ConfigService],
    },
    {
      provide: 'DRIZZLE',
      useFactory: async (pool: Pool) => {
        const db = drizzle(pool, {
          schema,
          logger: process.env.NODE_ENV === 'development',
        });

        // Test connection on startup
        try {
          await db.execute(sql`SELECT 1`);
          console.log('PostgreSQL connected via pg.Pool + Drizzle');
        } catch (error) {
          console.error('Failed to connect to PostgreSQL:', error);
          process.exit(1);
        }

        return db;
      },
      inject: ['DATABASE_POOL'],
    },
  ],
  exports: ['DRIZZLE'],
})
export class DatabaseModule {}
import { Injectable, Logger } from "@nestjs/common";
import { RedisCacheService } from "../redis-cache.service";

export interface IdempotencyOptions {
  ttlSeconds?: number;
}

/**
 * Idempotency Store
 * Prevents duplicate operations by caching responses using correlation IDs
 * Uses Redis for distributed caching across service instances
 */
@Injectable()
export class IdempotencyStore {
  private readonly logger = new Logger(IdempotencyStore.name);
  private readonly defaultTtlSeconds = 3600; // 1 hour default

  constructor(private readonly redisCache: RedisCacheService) { }

  /**
   * Get cached response for correlation ID
   * @param correlationId - Unique correlation ID for the request
   * @returns Cached response or null if not found
   */
  async get<TResponse>(correlationId: string): Promise<TResponse | null> {
    try {
      const key = this.buildKey(correlationId);
      const cached = await this.redisCache.get<TResponse>(key);

      if (cached) {
        this.logger.debug("Idempotency cache hit", {
          correlation_id: correlationId,
          key,
        });
      }

      return cached;
    } catch (error) {
      this.logger.error("Failed to get from idempotency cache", {
        correlation_id: correlationId,
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  /**
   * Store response for correlation ID
   * @param correlationId - Unique correlation ID for the request
   * @param response - Response to cache
   * @param options - Caching options
   */
  async set<TResponse>(
    correlationId: string,
    response: TResponse,
    options: IdempotencyOptions = {}
  ): Promise<void> {
    try {
      const key = this.buildKey(correlationId);
      const ttl = options.ttlSeconds || this.defaultTtlSeconds;

      await this.redisCache.set(key, response, ttl);

      this.logger.debug("Stored response in idempotency cache", {
        correlation_id: correlationId,
        key,
        ttl_seconds: ttl,
      });
    } catch (error) {
      this.logger.error("Failed to store in idempotency cache", {
        correlation_id: correlationId,
        error: error instanceof Error ? error.message : String(error),
      });
      // Don't throw - idempotency is nice-to-have, not critical
    }
  }

  /**
   * Check if correlation ID exists in cache
   * @param correlationId - Unique correlation ID for the request
   * @returns true if exists, false otherwise
   */
  async exists(correlationId: string): Promise<boolean> {
    try {
      const key = this.buildKey(correlationId);
      return await this.redisCache.exists(key);
    } catch (error) {
      this.logger.error("Failed to check idempotency cache existence", {
        correlation_id: correlationId,
        error: error instanceof Error ? error.message : String(error),
      });
      return false;
    }
  }

  /**
   * Delete cached response for correlation ID
   * @param correlationId - Unique correlation ID for the request
   */
  async delete(correlationId: string): Promise<void> {
    try {
      const key = this.buildKey(correlationId);
      await this.redisCache.del(key);

      this.logger.debug("Deleted from idempotency cache", {
        correlation_id: correlationId,
        key,
      });
    } catch (error) {
      this.logger.error("Failed to delete from idempotency cache", {
        correlation_id: correlationId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Get cache statistics
   * @returns Cache statistics object
   */
  async getStats(): Promise<{
    total_keys: number;
    memory_usage: string;
  }> {
    try {
      // This would need to be implemented based on Redis commands
      // For now, return basic stats
      return {
        total_keys: 0,
        memory_usage: "unknown",
      };
    } catch (error) {
      this.logger.error("Failed to get idempotency cache stats", {
        error: error instanceof Error ? error.message : String(error),
      });
      return {
        total_keys: 0,
        memory_usage: "error",
      };
    }
  }

  /**
   * Build Redis key for correlation ID
   * @param correlationId - Correlation ID
   * @returns Redis key
   */
  private buildKey(correlationId: string): string {
    return `idempotency:auth:${correlationId}`;
  }
}

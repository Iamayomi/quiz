import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { EnvironmentConfig } from '../../config/config.types';
import { SessionData, OTPData, RateLimitResult } from './cache.types';

@Injectable()
export class RedisCacheService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisCacheService.name);
  private readonly redis: Redis;

  constructor(private readonly configService: ConfigService<EnvironmentConfig>) {
    const cacheConfig = this.configService.get('cache.redis', { infer: true })!;

    // Create Redis instance using configuration
    this.redis = new Redis(cacheConfig.uri, {
      password: cacheConfig.password,
      db: cacheConfig.db,
      connectTimeout: cacheConfig.connect_timeout,
      lazyConnect: cacheConfig.lazy_connect,
      maxRetriesPerRequest: cacheConfig.max_retries_per_request,
    });

    this.redis.on('connect', () => {
      this.logger.log('🔴 Redis connected successfully');
    });

    this.redis.on('error', error => {
      this.logger.error('Redis connection error:', error);
    });
  }

  async onModuleDestroy() {
    await this.redis.disconnect();
    this.logger.log('🔴 Redis disconnected');
  }

  // =====================================
  // SESSION MANAGEMENT
  // =====================================

  async setSession(
    sessionId: string,
    sessionData: SessionData,
    ttlSeconds?: number,
  ): Promise<void> {
    try {
      const key = `session:${sessionId}`;
      const defaultTtl =
        this.configService.get('cache.ttl.session', { infer: true }) || 86400;
      const ttl = ttlSeconds || defaultTtl;

      await this.redis.setex(key, ttl, JSON.stringify(sessionData));
      this.logger.debug(`Session cached: ${sessionId}`);
    } catch (error) {
      this.logger.error(`Failed to cache session ${sessionId}:`, error);
      throw error;
    }
  }

  async getSession(sessionId: string): Promise<SessionData | null> {
    try {
      const key = `session:${sessionId}`;
      const data = await this.redis.get(key);

      if (!data) {
        this.logger.debug(`Session not found: ${sessionId}`);
        return null;
      }

      this.logger.debug(`Session retrieved: ${sessionId}`);
      return JSON.parse(data);
    } catch (error) {
      this.logger.error(`Failed to retrieve session ${sessionId}:`, error);
      return null;
    }
  }

  async deleteSession(sessionId: string): Promise<boolean> {
    try {
      const key = `session:${sessionId}`;
      const result = await this.redis.del(key);

      this.logger.debug(`Session deleted: ${sessionId}`);
      return result > 0;
    } catch (error) {
      this.logger.error(`Failed to delete session ${sessionId}:`, error);
      return false;
    }
  }

  async deleteUserSessions(userId: string): Promise<number> {
    try {
      const pattern = `session:*`;
      const keys = await this.redis.keys(pattern);

      let deletedCount = 0;
      for (const key of keys) {
        const sessionData = await this.redis.get(key);
        if (sessionData) {
          const session: SessionData = JSON.parse(sessionData);
          if (session.user_id === userId) {
            await this.redis.del(key);
            deletedCount++;
          }
        }
      }

      this.logger.log(`Deleted ${deletedCount} sessions for user: ${userId}`);
      return deletedCount;
    } catch (error) {
      this.logger.error(`Failed to delete sessions for user ${userId}:`, error);
      return 0;
    }
  }

  // =====================================
  // JWT TOKEN BLACKLISTING
  // =====================================

  async blacklistToken(tokenId: string, expiresAt: Date): Promise<void> {
    try {
      const key = `blacklist:${tokenId}`;
      const ttl = Math.max(
        Math.floor((expiresAt.getTime() - Date.now()) / 1000),
        0,
      );

      if (ttl > 0) {
        await this.redis.setex(key, ttl, 'blacklisted');
        this.logger.debug(`🚫 Token blacklisted: ${tokenId}`);
      }
    } catch (error) {
      this.logger.error(`Failed to blacklist token ${tokenId}:`, error);
      throw error;
    }
  }

  async isTokenBlacklisted(tokenId: string): Promise<boolean> {
    try {
      const key = `blacklist:${tokenId}`;
      const result = await this.redis.exists(key);

      const isBlacklisted = result === 1;
      this.logger.debug(`Token ${tokenId} blacklisted: ${isBlacklisted}`);
      return isBlacklisted;
    } catch (error) {
      this.logger.error(`Failed to check token blacklist ${tokenId}:`, error);
      return false;
    }
  }

  // =====================================
  // LIST USER SESSIONS
  // =====================================
  async listUserSessions(userId: string): Promise<SessionData[]> {
    try {
      const pattern = `session:*`;
      const keys = await this.redis.keys(pattern);
      const sessions: SessionData[] = [];

      for (const key of keys) {
        const data = await this.redis.get(key);
        if (!data) continue;
        const session: SessionData = JSON.parse(data);
        if (session.user_id === userId) {
          sessions.push(session);
        }
      }

      return sessions;
    } catch (error) {
      this.logger.error(`Failed to list sessions for user ${userId}:`, error);
      return [];
    }
  }

  // =====================================
  // TOKEN ↔ SESSION MAPPING (JTI)
  // =====================================

  async mapJtiToSession(
    jti: string,
    sessionId: string,
    ttlSeconds: number,
  ): Promise<void> {
    try {
      await this.redis.setex(`jti:${jti}`, ttlSeconds, sessionId);
      await this.redis.setex(`session_jti:${sessionId}`, ttlSeconds, jti);
      this.logger.debug(`Mapped jti to session: ${jti} -> ${sessionId}`);
    } catch (error) {
      this.logger.error('Failed to map jti to session', {
        jti,
        sessionId,
        error,
      });
    }
  }

  async getSessionIdByJti(jti: string): Promise<string | null> {
    try {
      const val = await this.redis.get(`jti:${jti}`);
      return val || null;
    } catch (error) {
      this.logger.error('Failed to get session by jti', { jti, error });
      return null;
    }
  }

  async getJtiBySessionId(sessionId: string): Promise<string | null> {
    try {
      const val = await this.redis.get(`session_jti:${sessionId}`);
      return val || null;
    } catch (error) {
      this.logger.error('Failed to get jti by session', { sessionId, error });
      return null;
    }
  }

  async getJtiTtlSeconds(jti: string): Promise<number | null> {
    try {
      const ttl = await this.redis.ttl(`jti:${jti}`);
      if (ttl && ttl > 0) return ttl;
      return null;
    } catch (error) {
      this.logger.error('Failed to get TTL for jti', { jti, error });
      return null;
    }
  }

  // =====================================
  // OTP MANAGEMENT
  // =====================================

  async setOTP(
    otpReference: string,
    otpData: OTPData,
    ttlSeconds?: number,
  ): Promise<void> {
    try {
      const key = `otp:${otpReference}`;
      const defaultTtl =
        this.configService.get('cache.ttl.otp', { infer: true }) || 300;
      const ttl = ttlSeconds || defaultTtl;

      await this.redis.setex(key, ttl, JSON.stringify(otpData));
      this.logger.debug(`📱 OTP cached: ${otpReference}`);
    } catch (error) {
      this.logger.error(`Failed to cache OTP ${otpReference}:`, error);
      throw error;
    }
  }

  async getOTP(otpReference: string): Promise<OTPData | null> {
    try {
      const key = `otp:${otpReference}`;
      const data = await this.redis.get(key);

      if (!data) {
        this.logger.debug(`OTP not found: ${otpReference}`);
        return null;
      }

      this.logger.debug(`OTP retrieved: ${otpReference}`);
      return JSON.parse(data);
    } catch (error) {
      this.logger.error(`Failed to retrieve OTP ${otpReference}:`, error);
      return null;
    }
  }

  async deleteOTP(otpReference: string): Promise<boolean> {
    try {
      const key = `otp:${otpReference}`;
      const result = await this.redis.del(key);

      this.logger.debug(`OTP deleted: ${otpReference}`);
      return result > 0;
    } catch (error) {
      this.logger.error(`Failed to delete OTP ${otpReference}:`, error);
      return false;
    }
  }

  async incrementOTPAttempts(otpReference: string): Promise<number> {
    try {
      const otpData = await this.getOTP(otpReference);
      if (!otpData) {
        return 0;
      }

      otpData.attempts += 1;

      // Calculate remaining TTL
      const ttl = await this.redis.ttl(`otp:${otpReference}`);
      await this.setOTP(otpReference, otpData, ttl > 0 ? ttl : 300);

      this.logger.debug(
        `📱 OTP attempts incremented: ${otpReference} (${otpData.attempts})`,
      );
      return otpData.attempts;
    } catch (error) {
      this.logger.error(
        `Failed to increment OTP attempts ${otpReference}:`,
        error,
      );
      return 0;
    }
  }

  // =====================================
  // RATE LIMITING
  // =====================================

  async incrementRateLimit(
    key: string,
    windowSeconds: number,
    maxAttempts: number,
  ): Promise<RateLimitResult> {
    try {
      const rateLimitKey = `rate:${key}`;

      // Use sliding window with current timestamp
      const now = Date.now();
      const windowStart = now - windowSeconds * 1000;

      // Remove old entries and add current request
      await this.redis
        .multi()
        .zremrangebyscore(rateLimitKey, '-inf', windowStart)
        .zadd(rateLimitKey, now, now)
        .expire(rateLimitKey, windowSeconds)
        .exec();

      // Count requests in current window
      const count = await this.redis.zcard(rateLimitKey);
      const remaining = Math.max(0, maxAttempts - count);
      const blocked = count > maxAttempts;
      const reset_time = new Date(now + windowSeconds * 1000);

      this.logger.debug(
        `⏱️ Rate limit ${key}: ${count}/${maxAttempts}, blocked: ${blocked}`,
      );

      return { count, remaining, reset_time, blocked };
    } catch (error) {
      this.logger.error(`Failed to check rate limit ${key}:`, error);
      // Return permissive values on error
      return {
        count: 0,
        remaining: maxAttempts,
        reset_time: new Date(),
        blocked: false,
      };
    }
  }

  async resetRateLimit(key: string): Promise<void> {
    try {
      const rateLimitKey = `rate:${key}`;
      await this.redis.del(rateLimitKey);

      this.logger.debug(`🔄 Rate limit reset: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to reset rate limit ${key}:`, error);
    }
  }

  // =====================================
  // GENERAL CACHE OPERATIONS
  // =====================================

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    try {
      const stringValue =
        typeof value === 'string' ? value : JSON.stringify(value);

      if (ttlSeconds) {
        await this.redis.setex(key, ttlSeconds, stringValue);
      } else {
        await this.redis.set(key, stringValue);
      }

      this.logger.debug(`Cache set: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to set cache ${key}:`, error);
      throw error;
    }
  }

  async get<T = any>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);

      if (!value) {
        this.logger.debug(`Cache miss: ${key}`);
        return null;
      }

      this.logger.debug(`Cache hit: ${key}`);

      try {
        return JSON.parse(value);
      } catch {
        return value as T;
      }
    } catch (error) {
      this.logger.error(`Failed to get cache ${key}:`, error);
      return null;
    }
  }

  async del(key: string): Promise<boolean> {
    try {
      const result = await this.redis.del(key);
      this.logger.debug(`Cache deleted: ${key}`);
      return result > 0;
    } catch (error) {
      this.logger.error(`Failed to delete cache ${key}:`, error);
      return false;
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error) {
      this.logger.error(`Failed to check cache exists ${key}:`, error);
      return false;
    }
  }

  async flushAll(): Promise<void> {
    try {
      await this.redis.flushall();
      this.logger.warn('🧹 All cache data flushed');
    } catch (error) {
      this.logger.error('Failed to flush cache:', error);
      throw error;
    }
  }
}

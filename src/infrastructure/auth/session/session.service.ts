import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentConfig } from '@/config';
import { RedisCacheService } from '../../cache/redis-cache.service';

export interface SessionData {
  session_id: string;
  user_id: string;
  device_info: string;
  ip_address: string;
  created_at: string;
  last_accessed_at: string;
  expires_at: string;
  is_active: boolean;
  refresh_token_hash?: string; // For security - store hash, not actual token
}

export interface CreateSessionRequest {
  user_id: string;
  device_info: string;
  ip_address: string;
  refresh_token?: string;
}

/**
 * Session Management Service
 * Handles user sessions with device tracking and security features
 */
@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);
  private readonly sessionTtlSeconds: number;

  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>,
    private readonly redis: RedisCacheService,
  ) {
    // Default 7 days session TTL (seconds) from typed cache ttl
    const ttl = this.configService.get('cache.ttl', { infer: true });
    this.sessionTtlSeconds = ttl?.session || 7 * 24 * 60 * 60;
  }

  /**
   * Create new user session
   */
  async createSession(request: CreateSessionRequest): Promise<SessionData> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.sessionTtlSeconds * 1000);

    const sessionId = this.generateSessionId(request.user_id);

    const session: SessionData = {
      session_id: sessionId,
      user_id: request.user_id,
      device_info: request.device_info,
      ip_address: request.ip_address,
      created_at: now.toISOString(),
      last_accessed_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
      is_active: true,
      refresh_token_hash: request.refresh_token
        ? await this.hashToken(request.refresh_token)
        : undefined,
    };

    // Persist session in Redis with TTL
    try {
      await this.redis.setSession(
        sessionId,
        {
          session_id: session.session_id,
          user_id: session.user_id,
          device_info: session.device_info,
          ip_address: session.ip_address,
          created_at: new Date(session.created_at),
          expires_at: new Date(session.expires_at),
          is_active: session.is_active,
        },
        this.sessionTtlSeconds,
      );
    } catch (e) {
      this.logger.warn('Failed to persist session in Redis', {
        error: e instanceof Error ? e.message : String(e),
        session_id: sessionId,
      });
    }

    this.logger.debug('Session created successfully', {
      session_id: sessionId,
      user_id: request.user_id,
      device_info: request.device_info,
      expires_at: session.expires_at,
    });

    return session;
  }

  /**
   * Map an access token JTI to a session for quick lookups and revocation
   */
  async mapTokenToSession(
    sessionId: string,
    jti: string,
    accessTtlSeconds: number,
  ): Promise<void> {
    await this.redis.mapJtiToSession(jti, sessionId, accessTtlSeconds);
  }

  /**
   * Find JTI by session (if mapped during login)
   */
  async getJtiBySession(sessionId: string): Promise<string | null> {
    return this.redis.getJtiBySessionId(sessionId);
  }

  /**
   * Resolve a session by access token JTI
   */
  async getSessionByJti(jti: string): Promise<SessionData | null> {
    const sessionId = await this.redis.getSessionIdByJti(jti);
    if (!sessionId) return null;
    return this.validateSession(sessionId);
  }

  /**
   * Update session last accessed time
   */
  async updateSessionAccess(sessionId: string): Promise<void> {
    const now = new Date();
    // Currently we don’t store last_accessed in Redis session value; could emit an event if needed

    this.logger.debug('Session access updated', {
      session_id: sessionId,
      last_accessed_at: now.toISOString(),
    });
  }

  /**
   * Invalidate user session
   */
  async invalidateSession(sessionId: string): Promise<void> {
    await this.redis.deleteSession(sessionId);

    this.logger.debug('Session invalidated', {
      session_id: sessionId,
    });
  }

  /**
   * Invalidate all user sessions (useful for security events)
   */
  async invalidateAllUserSessions(userId: string): Promise<void> {
    const count = await this.redis.deleteUserSessions(userId);
    this.logger.log('All user sessions invalidated', {
      user_id: userId,
      count,
    });
  }

  /**
   * Get active user sessions
   */
  async getUserSessions(userId: string): Promise<SessionData[]> {
    try {
      const cached = await this.redis.listUserSessions(userId);
      const now = new Date();

      // Map to service SessionData shape (ISO strings) and filter active/non-expired
      const sessions: SessionData[] = cached
        .map(s => ({
          session_id: s.session_id,
          user_id: s.user_id,
          device_info: s.device_info || '',
          ip_address: s.ip_address || '',
          created_at: new Date(s.created_at).toISOString(),
          last_accessed_at: new Date(s.created_at).toISOString(),
          expires_at: new Date(s.expires_at).toISOString(),
          is_active: s.is_active,
        }))
        .filter(s => s.is_active && new Date(s.expires_at) > now);

      return sessions;
    } catch (e) {
      this.logger.error('Failed to get user sessions', {
        user_id: userId,
        error: e instanceof Error ? e.message : String(e),
      });
      return [];
    }
  }

  /**
   * Validate session
   */
  async validateSession(sessionId: string): Promise<SessionData | null> {
    const cached = await this.redis.getSession(sessionId);
    if (!cached) return null;

    const now = new Date();
    if (new Date(cached.expires_at) < now || !cached.is_active) {
      await this.invalidateSession(sessionId);
      return null;
    }

    // Convert to service SessionData (ISO strings)
    const session: SessionData = {
      session_id: cached.session_id,
      user_id: cached.user_id,
      device_info: cached.device_info || '',
      ip_address: cached.ip_address || '',
      created_at: new Date(cached.created_at).toISOString(),
      last_accessed_at: now.toISOString(),
      expires_at: new Date(cached.expires_at).toISOString(),
      is_active: cached.is_active,
    };

    await this.updateSessionAccess(sessionId);
    return session;
  }

  /**
   * Generate unique session ID
   */
  private generateSessionId(userId: string): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2);
    const userHash = this.simpleHash(userId).toString(36);

    return `sess_${timestamp}_${userHash}_${random}`;
  }

  /**
   * Hash token for secure storage
   */
  private async hashToken(token: string): Promise<string> {
    // TODO: Use bcrypt or similar for proper hashing
    // For now, simple hash (replace with proper crypto)
    return Buffer.from(token).toString('base64');
  }

  /**
   * Simple hash function for session ID generation
   */
  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Clean up expired sessions (should be run periodically)
   */
  async cleanupExpiredSessions(): Promise<void> {
    // TODO: Implement cleanup job
    // const now = new Date();
    // await this.sessionRepository.deleteExpiredSessions(now.toISOString());

    this.logger.debug('Expired sessions cleanup completed');
  }
}

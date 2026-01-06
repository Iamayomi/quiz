import { Injectable } from '@nestjs/common';
import { StructuredLogger } from '@/common/logging/structured-logger';
import { SessionService } from '@/infrastructure/auth/session/session.service';
import { RedisCacheService } from '@/infrastructure/cache/redis-cache.service';
import { RevokeSessionDto } from '@/presentation/auth/dto';


@Injectable()
export class RevokeSessionUseCase {
  private readonly logger = new StructuredLogger(RevokeSessionUseCase.name);

  constructor(
    private readonly sessionService: SessionService,
    private readonly redisCache: RedisCacheService,
  ) { }

  async execute(
    payload: RevokeSessionDto,
  ) {

    this.logger.info('Revoking session', {
      session_id: payload.session_id,
      user_id: payload.user_id,
    });

    // Best-effort: blacklist current access token by JTI mapping (if present)
    const jti = await this.sessionService.getJtiBySession(payload.session_id);
    if (jti) {
      const ttl = await this.redisCache.getJtiTtlSeconds(jti);
      if (ttl && ttl > 0) {
        const expiresAt = new Date(Date.now() + ttl * 1000);
        await this.redisCache.blacklistToken(jti, expiresAt);
        this.logger.debug('Blacklisted token via JTI', { jti, ttl });
      }
    }

    // Invalidate session in Redis
    await this.sessionService.invalidateSession(payload.session_id);

    return {
      revoked_at: new Date(),
      payload,
    };
  }
}

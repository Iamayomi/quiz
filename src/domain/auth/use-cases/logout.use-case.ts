import { Injectable } from '@nestjs/common';
import { StructuredLogger } from '@/common/logging/structured-logger';
import { SessionService } from '@/infrastructure/auth/session/session.service';
import { RedisCacheService } from '@/infrastructure/cache/redis-cache.service';


@Injectable()
export class LogoutUseCase {
    private readonly logger = new StructuredLogger(LogoutUseCase.name);

    constructor(
        private readonly sessionService: SessionService,
        private readonly redisCache: RedisCacheService,
    ) { }

    async execute(
        payload: {
            user_id: string;
            session_id?: string;
            revoke_all_sessions?: boolean;
        },
    ) {
        this.logger.info('Processing logout', {
            user_id: payload.user_id,
            session_id: payload.session_id,
            revoke_all_sessions: !!payload.revoke_all_sessions,
        });

        if (payload.revoke_all_sessions) {
            // Invalidate all sessions; optionally blacklist any mapped JTIs
            const sessions = await this.sessionService.getUserSessions(
                payload.user_id,
            );
            for (const s of sessions) {
                const jti = await this.sessionService.getJtiBySession(s.session_id);
                if (jti) {
                    const ttl = await this.redisCache.getJtiTtlSeconds(jti);
                    if (ttl && ttl > 0) {
                        await this.redisCache.blacklistToken(
                            jti,
                            new Date(Date.now() + ttl * 1000),
                        );
                    }
                }
                await this.sessionService.invalidateSession(s.session_id);
            }
        } else if (payload.session_id) {
            const jti = await this.sessionService.getJtiBySession(payload.session_id);
            if (jti) {
                const ttl = await this.redisCache.getJtiTtlSeconds(jti);
                if (ttl && ttl > 0) {
                    await this.redisCache.blacklistToken(
                        jti,
                        new Date(Date.now() + ttl * 1000),
                    );
                }
            }
            await this.sessionService.invalidateSession(payload.session_id);
        }

        return {
            user_id: payload.user_id,
            session_id: payload.session_id,
            revoke_all_sessions: payload.revoke_all_sessions,
        };
    }
}

import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common/logging/structured-logger";
import { SessionService } from "@/infrastructure/auth/session/session.service";
import { RedisCacheService } from "@/infrastructure/cache/redis-cache.service";
import { LogoutResponse } from "../interfaces";
import {
  createInternalError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class LogoutUseCase {
  private readonly logger = new StructuredLogger(LogoutUseCase.name);

  constructor(
    private readonly sessionService: SessionService,
    private readonly redisCache: RedisCacheService
  ) { }

  async execute(payload: {
    user_id: string;
    session_id?: string;
    revoke_all_sessions?: boolean;
  }): Promise<LogoutResponse> {
    try {
      this.logger.info("Processing logout", {
        user_id: payload.user_id,
        session_id: payload.session_id,
        revoke_all_sessions: !!payload.revoke_all_sessions,
      });

      if (!payload.user_id) {
        return ResponseBuilder.error<LogoutResponse>(
          createRequiredError("user_id")
        );
      }

      if (payload.revoke_all_sessions) {
        // Invalidate all sessions; optionally blacklist any mapped JTIs
        const sessions = await this.sessionService.getUserSessions(
          payload.user_id
        );
        for (const s of sessions) {
          const jti = await this.sessionService.getJtiBySession(s.session_id);
          if (jti) {
            const ttl = await this.redisCache.getJtiTtlSeconds(jti);
            if (ttl && ttl > 0) {
              await this.redisCache.blacklistToken(
                jti,
                new Date(Date.now() + ttl * 1000)
              );
            }
          }
          await this.sessionService.invalidateSession(s.session_id);
        }
      } else if (payload.session_id) {
        const jti = await this.sessionService.getJtiBySession(
          payload.session_id
        );
        if (jti) {
          const ttl = await this.redisCache.getJtiTtlSeconds(jti);
          if (ttl && ttl > 0) {
            await this.redisCache.blacklistToken(
              jti,
              new Date(Date.now() + ttl * 1000)
            );
          }
        }
        await this.sessionService.invalidateSession(payload.session_id);
      }

      return ResponseBuilder.success<LogoutResponse>(
        {
          user_id: payload.user_id,
          session_id: payload.session_id,
          revoke_all_sessions: payload.revoke_all_sessions,
        },
        "Logout successful",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to logout",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<LogoutResponse>(
        createInternalError("Logout failed")
      );
    }
  }
}

import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "../../../common/logging/structured-logger";
import { JwtGenerationService } from "../../../infrastructure/auth/jwt/jwt-generation.service";
import { SessionService } from "../../../infrastructure/auth/session/session.service";
import { JwtService } from "@nestjs/jwt";
import { UserRepository } from "@/infrastructure";
import { RefreshTokenDto } from "@/presentation/auth/dto";
import { RequestUtils, UserStatus } from "@/common";
import { RefreshTokenResponse } from "../interfaces";
import {
  createInternalError,
  createRequiredError,
  createUnauthenticatedError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Refresh Token Use Case
 * Handles token refresh with security token rotation and session validation
 */
@Injectable()
export class RefreshTokenUseCase {
  private readonly logger = new StructuredLogger(RefreshTokenUseCase.name);

  constructor(
    private userRepository: UserRepository,
    private readonly jwtGenerationService: JwtGenerationService,
    private readonly sessionService: SessionService,
    private readonly jwtService: JwtService
  ) {}

  async execute(request: RefreshTokenDto): Promise<RefreshTokenResponse> {
    this.logger.info("Token refresh attempt initiated", {
      has_refresh_token: !!request.refresh_token,
      device_info: RequestUtils.getDeviceInfo(),
    });

    try {
      if (!request.refresh_token) {
        return ResponseBuilder.error<RefreshTokenResponse>(
          createRequiredError("refresh_token")
        );
      }

      // Verify refresh token
      const payload = await this.jwtService.verifyAsync(request.refresh_token);

      if (payload.token_type !== "refresh") {
        this.logger.warn("Invalid token type for refresh", {
          token_type: payload.token_type,
        });
        return ResponseBuilder.error<RefreshTokenResponse>(
          createUnauthenticatedError("Invalid refresh token", "refresh_token")
        );
      }

      const userId = payload.sub;
      if (!userId) {
        this.logger.warn("Missing user ID in refresh token", {
          user_id: userId,
        });
        return ResponseBuilder.error<RefreshTokenResponse>(
          createUnauthenticatedError("Invalid refresh token", "refresh_token")
        );
      }

      // Find user to validate account status
      const user = await this.userRepository.findById(userId);
      if (!user) {
        this.logger.warn("User not found for refresh token", {
          user_id: userId,
        });
        return ResponseBuilder.error<RefreshTokenResponse>(
          createUnauthenticatedError("Invalid refresh token", "refresh_token")
        );
      }

      // Check account status - only ACTIVE users can refresh tokens
      if (user.status !== UserStatus.ACTIVE) {
        this.logger.warn("Token refresh failed - account not active", {
          user_id: user.id,
          status: user.status,
        });
        return ResponseBuilder.error<RefreshTokenResponse>(
          createUnauthenticatedError(
            "Account is inactive or suspended",
            "status"
          )
        );
      }

      // Generate new JWT tokens (token rotation)
      const tokens = await this.jwtGenerationService.generateTokens({
        id: user.id!,
        email: user.email,
        username: user.username ?? undefined,
        fullName: user.fullName,
        roles: user.roles,
      });

      // Create new session (invalidates old refresh token)
      const session = await this.sessionService.createSession({
        user_id: user.id!,
        device_info: RequestUtils.getDeviceInfo() || "Unknown",
        ip_address: RequestUtils.getClientIpFromHeaders() || "Unknown",
        refresh_token: tokens.refresh_token,
      });

      // Map new access token jti to session
      try {
        if (tokens.access_jti) {
          await this.sessionService.mapTokenToSession(
            session.session_id,
            tokens.access_jti,
            tokens.expires_in
          );
        }
      } catch (e) {
        this.logger.warn("Failed to map access JTI to session", {
          session_id: session.session_id,
          error: e instanceof Error ? e.message : String(e),
        });
      }

      // Update user's last login time
      await this.userRepository.updateLastLogin(user.id!);

      this.logger.info("Token refresh successful", {
        user_id: user.id,
        session_id: session.session_id,
        token_expires_in: tokens.expires_in,
      });

      return ResponseBuilder.success<RefreshTokenResponse>(
        {
          tokens: {
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            expires_at: new Date(
              Date.now() + tokens.expires_in * 1000
            ).toISOString(),
            token_type: tokens.token_type,
          },
          refreshed_at: new Date(),
          revoked_at: new Date(),
        },
        "Token refreshed successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Token refresh failed",
        error instanceof Error ? error : new Error(String(error))
      );

      // Handle JWT verification errors
      if (error instanceof Error) {
        if (error.name === "TokenExpiredError") {
          return ResponseBuilder.error<RefreshTokenResponse>(
            createUnauthenticatedError("Refresh token expired", "refresh_token")
          );
        }
        if (error.name === "JsonWebTokenError") {
          return ResponseBuilder.error<RefreshTokenResponse>(
            createUnauthenticatedError("Invalid refresh token", "refresh_token")
          );
        }
      }

      return ResponseBuilder.error<RefreshTokenResponse>(
        createInternalError("Token refresh failed")
      );
    }
  }
}

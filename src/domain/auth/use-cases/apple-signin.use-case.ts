import { Injectable } from "@nestjs/common";
import { JwtGenerationService } from "../../../infrastructure/auth/jwt/jwt-generation.service";
import { SessionService } from "../../../infrastructure/auth/session/session.service";
import { RequestUtils } from "../../../common/utils";
import {
  AuthProvider,
  Role,
  StructuredLogger,
  UserRole,
  UserStatus,
} from "@/common";
import { FirebaseAdminUseCase } from "./firebase-admin.use-case";
import { OAuthSigninDto } from "@/presentation/auth/dto";
import { AppleSigninResponse } from "../interfaces";
import {
  createInternalError,
  createPermissionDeniedError,
  createRequiredError,
  createUnauthenticatedError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Apple Signin Use Case
 * Handles user authentication via Firebase Apple OAuth
 * Generates JWT tokens and manages user sessions
 */

@Injectable()
export class AppleSigninUseCase {
  private readonly logger = new StructuredLogger(AppleSigninUseCase.name);

  constructor(
    private readonly firebaseAdminUseCase: FirebaseAdminUseCase,
    private readonly jwtGenerationService: JwtGenerationService,
    private readonly sessionService: SessionService
  ) {}

  /**
   * Execute Apple login flow
   * @param idToken Firebase ID token from client
   * @param adminLogin Optional: restrict access to admin users
   */
  async execute(payload: OAuthSigninDto): Promise<AppleSigninResponse> {
    try {
      if (!payload.id_token) {
        return ResponseBuilder.error<AppleSigninResponse>(
          createRequiredError("id_token")
        );
      }

      this.logger.info("Apple sign-in initiated", {
        admin_login: Boolean(payload.admin_login),
      });

      // 1. Verify Firebase token & get user from firebaseAdminUseCase
      let user;
      try {
        user = await this.firebaseAdminUseCase.oauthLogin(
          payload.id_token,
          AuthProvider.APPLE
        );
      } catch (err) {
        this.logger.warn("Apple sign-in failed during Firebase verification", {
          error: err instanceof Error ? err.message : String(err),
        });
        return ResponseBuilder.error<AppleSigninResponse>(
          createUnauthenticatedError(
            err instanceof Error ? err.message : "Invalid Apple account",
            "id_token"
          )
        );
      }

      if (!user) {
        this.logger.warn(
          "Apple sign-in failed: No user returned from Firebase",
          {
            id_token: payload.id_token,
          }
        );
        return ResponseBuilder.error<AppleSigninResponse>(
          createUnauthenticatedError("Invalid Apple account", "id_token")
        );
      }

      // 2. Check if account is active
      if (user.status !== UserStatus.ACTIVE) {
        this.logger.warn("Apple sign-in failed: User account is not active", {
          user_id: user.id,
          status: user.status,
        });
        return ResponseBuilder.error<AppleSigninResponse>(
          createUnauthenticatedError(
            "Account is inactive or suspended",
            "status"
          )
        );
      }

      // 3. Restrict admin portal login if needed
      if (payload.admin_login && !this.userHasAdminPrivileges(user)) {
        this.logger.warn(
          "Apple sign-in failed: User lacks admin privileges for admin login",
          {
            user_id: user.id,
            roles: user.roles,
          }
        );
        return ResponseBuilder.error<AppleSigninResponse>(
          createPermissionDeniedError("Admin privileges required", "roles")
        );
      }

      // 4. Generate JWT tokens
      const tokens = await this.jwtGenerationService.generateTokens({
        id: user.id!,
        email: user.email,
        username: user.username ?? undefined,
        fullName: user.fullName,
        roles: user.roles,
      });

      // 5. Create user session
      const session = await this.sessionService.createSession({
        user_id: user.id!,
        device_info: RequestUtils.getDeviceInfo(),
        ip_address: RequestUtils.getClientIpFromHeaders(),
        refresh_token: tokens.refresh_token,
      });

      // 6. Map access token JTI to session for revocation/validation
      if (tokens.access_jti) {
        try {
          await this.sessionService.mapTokenToSession(
            session.session_id,
            tokens.access_jti,
            tokens.expires_in
          );
        } catch (e) {
          this.logger.warn("Failed to map access JTI to session", {
            session_id: session.session_id,
            error: e instanceof Error ? e.message : String(e),
          });
        }
      }

      // 7. Return standardized auth response
      return ResponseBuilder.success<AppleSigninResponse>(
        {
          user: user.toJSON(),
          tokens: {
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            expires_at: new Date(
              Date.now() + tokens.expires_in * 1000
            ).toISOString(),
            token_type: tokens.token_type,
          },
          session: {
            session_id: session.session_id,
            user_id: session.user_id,
            device_info: session.device_info,
            ip_address: session.ip_address,
            created_at: session.created_at,
            expires_at: session.expires_at,
            is_active: session.is_active,
          },
        },
        "Apple sign-in successful",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to sign in with Apple",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AppleSigninResponse>(
        createInternalError("Failed to sign in with Apple")
      );
    }
  }

  /**
   * Checks if user has admin privileges
   */
  private userHasAdminPrivileges(user: any): boolean {
    const elevatedRoles = [
      Role.SYSTEM_ADMIN,
      Role.ADMIN_PORTAL_ADMIN,
      Role.ADMIN_PORTAL_SUPPORT,
    ];
    const assignedRoles: Role[] = Array.isArray(user.roles) ? user.roles : [];

    if (assignedRoles.some(role => elevatedRoles.includes(role))) {
      return true;
    }

    return user.role === UserRole.ADMIN;
  }
}

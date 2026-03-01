import { Injectable } from "@nestjs/common";
import { StructuredLogger } from "@/common/logging/structured-logger";
import { JwtValidationService } from "@/infrastructure/auth/jwt/jwt-validation.service";
import { SessionService } from "@/infrastructure/auth/session/session.service";
import { UserRepository } from "@/infrastructure";
import { ValidateTokenDto } from "@/presentation/auth/dto";
import { ValidateTokenResponse } from "../interfaces";
import {
  createInternalError,
  createRequiredError,
  createUnauthenticatedError,
  ResponseBuilder,
} from "@/common/responses";

@Injectable()
export class ValidateTokenUseCase {
  private readonly logger = new StructuredLogger(ValidateTokenUseCase.name);

  constructor(
    private readonly jwtValidationService: JwtValidationService,
    private readonly sessionService: SessionService,
    private readonly userRepository: UserRepository
  ) { }

  async execute(request: ValidateTokenDto): Promise<ValidateTokenResponse> {
    try {
      this.logger.info("Validating access token", {
        access_token: request.access_token,
      });

      if (!request.access_token) {
        return ResponseBuilder.error<ValidateTokenResponse>(
          createRequiredError("access_token")
        );
      }

      const payload = await this.jwtValidationService.validateToken(
        request.access_token
      );

      // Attempt to resolve user and session (best-effort)
      const user = await this.userRepository.findById(payload.sub);
      const jti = (payload as any).jti as string | undefined;
      const session = jti
        ? await this.sessionService.getSessionByJti(jti)
        : undefined;

      return ResponseBuilder.success<ValidateTokenResponse>(
        {
          valid: true,
          user: user ? user.toJSON() : undefined,
          session: session || undefined,
        },
        "Token is valid",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to validate token",
        error instanceof Error ? error : new Error(String(error))
      );

      if (error instanceof Error) {
        return ResponseBuilder.error<ValidateTokenResponse>(
          createUnauthenticatedError(error.message, "access_token")
        );
      }

      return ResponseBuilder.error<ValidateTokenResponse>(
        createInternalError("Failed to validate token")
      );
    }
  }
}

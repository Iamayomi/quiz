import { Injectable } from '@nestjs/common';
import { StructuredLogger } from '@/common/logging/structured-logger';
import { JwtValidationService } from '@/infrastructure/auth/jwt/jwt-validation.service';
import { SessionService } from '@/infrastructure/auth/session/session.service';
import { UserRepository } from '@/infrastructure';
import { ValidateTokenDto } from '@/presentation/auth/dto';

@Injectable()
export class ValidateTokenUseCase {
  private readonly logger = new StructuredLogger(ValidateTokenUseCase.name);

  constructor(
    private readonly jwtValidationService: JwtValidationService,
    private readonly sessionService: SessionService,
    private readonly userRepository: UserRepository,
  ) { }

  async execute(
    request: ValidateTokenDto,
  ): Promise<any> {

    this.logger.info('Validating access token', {
      access_token: request.access_token,
    });

    const payload = await this.jwtValidationService.validateToken(
      request.access_token,
    );

    // Attempt to resolve user and session (best-effort)
    const user = await this.userRepository.findById(payload.sub);
    const jti = (payload as any).jti as string | undefined;
    const session = jti
      ? await this.sessionService.getSessionByJti(jti)
      : undefined;

    const userForResponse =
      user ||
      undefined;

    return {
      valid: true,
      user: userForResponse || undefined,
      session: session || undefined,
      request,
    };
  }
}

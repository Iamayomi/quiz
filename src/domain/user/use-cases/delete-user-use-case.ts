import { Injectable } from "@nestjs/common";
import { UserRepository } from "@/infrastructure";
import { SessionService } from "@/infrastructure/auth/session/session.service";
import { PasswordUtils } from "@/common/utils";
import { StructuredLogger, UserStatus } from "@/common";
import { DeleteUserDto } from "@/presentation/user/dto/delete-user.dto";
import { DeleteUserResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Delete User Use Case
 * Soft deletes a user account after password verification
 * Revokes all active sessions
 */

@Injectable()
export class DeleteUserUseCase {
  private readonly logger = new StructuredLogger(DeleteUserUseCase.name);
  private readonly passwordUtils = new PasswordUtils();

  constructor(
    private readonly userRepository: UserRepository,
    private readonly sessionService: SessionService
  ) {}

  async execute(payload: DeleteUserDto): Promise<DeleteUserResponse> {
    try {
      this.logger.info(`Account deletion requested`, {
        user_id: payload.user_id,
      });

      if (!payload.user_id) {
        this.logger.warn("Missing user_id for account deletion", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<DeleteUserResponse>(
          createRequiredError("user_id")
        );
      }

      if (!payload.password) {
        this.logger.warn("Missing password for account deletion", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<DeleteUserResponse>(
          createRequiredError("password")
        );
      }

      const user = await this.userRepository.findById(payload.user_id);

      if (!user) {
        this.logger.warn(`Account deletion failed: user not found`, {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<DeleteUserResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      if (user.status === UserStatus.DELETED) {
        this.logger.warn(`Account deletion blocked: already deleted`, {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<DeleteUserResponse>(
          createNotFoundError(
            "User",
            "user_id",
            "Account has already been deleted"
          )
        );
      }

      if (!user.passwordHash) {
        this.logger.warn(`Account deletion blocked: OAuth account`, {
          user_id: payload.user_id,
          provider: user.provider,
        });
        return ResponseBuilder.error<DeleteUserResponse>(
          createBadRequestError(
            "Password verification not supported for OAuth accounts",
            "password"
          )
        );
      }

      const passwordMatch = await this.passwordUtils.comparePassword(
        payload.password,
        user.passwordHash
      );

      if (!passwordMatch.isValid) {
        this.logger.warn(`Account deletion failed: invalid password`, {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<DeleteUserResponse>(
          createBadRequestError("Invalid password", "password")
        );
      }

      /**
       * Soft delete account
       */
      await this.userRepository.deleteUser(payload.user_id);

      this.logger.info(`User account soft deleted`, {
        user_id: payload.user_id,
      });

      /**
       * Revoke all sessions immediately
       */
      await this.sessionService.invalidateAllUserSessions(payload.user_id);

      this.logger.info(`All user sessions revoked`, {
        user_id: payload.user_id,
      });

      return ResponseBuilder.success<DeleteUserResponse>(
        {
          success: true,
          deleted_at: new Date(),
        },
        "Account deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to delete user account",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<DeleteUserResponse>(
        createInternalError("Failed to delete user account")
      );
    }
  }
}

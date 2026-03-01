import { Injectable } from "@nestjs/common";
import { UserRepository } from "@/infrastructure";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
  StructuredLogger,
} from "@/common";
import { AdminDeleteUserResponse } from "../interfaces";
import { AdminDeleteUserDto } from "@/presentation/admin/dto";

/**
 * Admin Delete User Permanently Use Case
 * Soft deletes a user account
 */

@Injectable()
export class AdminDeleteUserUseCase {
  private readonly logger = new StructuredLogger(AdminDeleteUserUseCase.name);

  constructor(private readonly userRepository: UserRepository) {}

  async execute(payload: AdminDeleteUserDto): Promise<AdminDeleteUserResponse> {
    try {
      this.logger.info(`Admin deletion requested`, {
        user_id: payload.user_id,
      });

      const user = await this.userRepository.findById(payload.user_id);

      if (!user) {
        this.logger.warn(`Admin deletion failed: user not found`, {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<AdminDeleteUserResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      /**
       * Delete account
       */
      await this.userRepository.deleteUser(payload.user_id);

      this.logger.info(`Admin deleted user account`, {
        user_id: payload.user_id,
      });
      return ResponseBuilder.success<AdminDeleteUserResponse>(
        { success: true, deleted_at: new Date() },
        "User account deleted successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to delete user account",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminDeleteUserResponse>(
        createInternalError("Failed to delete user account")
      );
    }
  }
}

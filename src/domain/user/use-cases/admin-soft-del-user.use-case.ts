import { Injectable, NotFoundException, Res } from "@nestjs/common";
import { UserRepository } from "@/infrastructure";
import {
  createInternalError,
  createNotFoundError,
  ResponseBuilder,
  StructuredLogger,
  UserStatus,
} from "@/common";
import { AdminDeleteUserResponse } from "../interfaces";
import { AdminDeleteUserDto } from "@/presentation/admin/dto";
import { create } from "domain";

/**
 * Admin Soft Delete User Use Case
 * Soft deletes a user account
 */

@Injectable()
export class AdminSoftDeleteUserUseCase {
  private readonly logger = new StructuredLogger(
    AdminSoftDeleteUserUseCase.name
  );

  constructor(private readonly userRepository: UserRepository) {}

  async execute(payload: AdminDeleteUserDto): Promise<AdminDeleteUserResponse> {
    try {
      this.logger.info("Attempting to soft delete user", {
        userId: payload.user_id,
      });
      const user = await this.userRepository.findById(payload.user_id);

      if (user.status === UserStatus.DELETED) {
        return ResponseBuilder.error<AdminDeleteUserResponse>(
          createNotFoundError("User", "User is already deleted")
        );
      }

      if (!user) {
        this.logger.warn(`Admin soft deletion failed: user not found`, {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<AdminDeleteUserResponse>(
          createNotFoundError("User", "User not found")
        );
      }

      /**
       * Soft delete account
       */
      await this.userRepository.softDeleteUser(payload.user_id);

      this.logger.info(`Admin soft deleted user account`, {
        user_id: payload.user_id,
      });
      return ResponseBuilder.success<AdminDeleteUserResponse>(
        {
          success: true,
          deleted_at: new Date(),
        },
        "User account soft deleted successfully",
        200
      ) as any;
      // return {
      //   success: true,
      //   deleted_at: new Date(),
      // };
    } catch (error) {
      this.logger.error(
        "Error occurred while soft deleting user",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<AdminDeleteUserResponse>(
        createInternalError("Failed to soft delete user")
      );
    }
  }
}

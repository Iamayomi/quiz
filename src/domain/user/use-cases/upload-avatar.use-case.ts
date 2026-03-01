import { Injectable } from "@nestjs/common";
import { CloudinaryService, UserRepository } from "@/infrastructure";
import { StructuredLogger } from "@/common";
import { UploadAvatarDto } from "@/presentation/user/dto";
import { UpdateUserAvatarResponse } from "../interfaces";
import {
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";

/**
 * Upload Avatar Use Case
 * Uploads user profile image to Cloudinary
 */

@Injectable()
export class UploadAvatarUseCase {
  private readonly logger = new StructuredLogger(UploadAvatarUseCase.name);

  constructor(
    private readonly cloudinaryService: CloudinaryService,
    private readonly userRepository: UserRepository
  ) { }

  async execute(payload: UploadAvatarDto): Promise<UpdateUserAvatarResponse> {
    try {
      this.logger.info("Processing avatar upload", {
        userId: payload.user_id,
      });

      if (!payload.user_id) {
        this.logger.warn("Missing user_id for avatar upload", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<UpdateUserAvatarResponse>(
          createRequiredError("user_id")
        );
      }

      const user = await this.userRepository.findById(payload.user_id);

      if (!user) {
        this.logger.warn("Avatar upload failed: user not found", {
          userId: payload.user_id,
        });
        return ResponseBuilder.error<UpdateUserAvatarResponse>(
          createNotFoundError("User", "user_id")
        );
      }

      if (user.avatarUrl) {
        await this.cloudinaryService.deleteImage(user.avatarUrl);
      }

      const uploadResult = await this.cloudinaryService.uploadImage(
        payload.file,
        "avatars"
      );

      await this.userRepository.updateAvatar(
        payload.user_id,
        uploadResult.secure_url
      );

      this.logger.info("User avatar updated", { userId: payload.user_id });

      return ResponseBuilder.success<UpdateUserAvatarResponse>(
        {
          success: true,
          avatar_url: uploadResult.secure_url,
          updated_at: new Date(),
        },
        "Avatar uploaded successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to upload avatar",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UpdateUserAvatarResponse>(
        createInternalError("Failed to upload avatar")
      );
    }
  }
}

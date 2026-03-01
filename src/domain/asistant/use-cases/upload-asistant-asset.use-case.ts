import { Injectable } from "@nestjs/common";
import { StructuredLogger, AsistantAssetType } from "@/common";
import { AsistantAssetRepository } from "@/infrastructure";
import { CloudinaryService } from "@/infrastructure";
import { UploadAsistantAssetResponse } from "../interfaces";
import {
  createBadRequestError,
  createInternalError,
  createRequiredError,
  ResponseBuilder,
} from "@/common/responses";
import { UploadAsistantAssetDto } from "@/presentation/asistant/dtos";
import { AsistantAssetEntity } from "../entities";

@Injectable()
export class UploadAsistantAssetUseCase {
  private readonly logger = new StructuredLogger(
    UploadAsistantAssetUseCase.name
  );

  constructor(
    private readonly asistantAssetRepository: AsistantAssetRepository,
    private readonly cloudinaryService: CloudinaryService
  ) {}

  async execute(
    payload: UploadAsistantAssetDto
  ): Promise<UploadAsistantAssetResponse> {
    try {
      this.logger.debug("Executing Upload Asistant Asset with payload", {
        user_id: payload.user_id,
        session_id: payload.session_id ?? null,
        file_size: payload.file?.size ?? null,
        file_type: payload.file?.mimetype ?? null,
        original_name: payload.file?.originalname ?? null,
      });

      if (!payload?.user_id) {
        this.logger.warn(
          "Upload Asistant Asset failed: Missing user_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<UploadAsistantAssetResponse>(
          createRequiredError("user_id")
        );
      }

      this.logger.debug("Executing Upload Asistant Asset", {
        user_id: payload.user_id,
        session_id: payload.session_id ?? null,
        file_size: payload.file?.size ?? null,
        file_type: payload.file?.mimetype ?? null,
        original_name: payload.file?.originalname ?? null,
      });

      if (!payload.file) {
        this.logger.warn(
          "Upload Asistant Asset failed: Missing file in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<UploadAsistantAssetResponse>(
          createRequiredError("file")
        );
      }

      const isPdf = payload.file.mimetype === "application/pdf";
      const isImage = payload.file.mimetype.startsWith("image/");

      if (!isPdf && !isImage) {
        this.logger.warn(
          "Upload Asistant Asset failed: Unsupported file type",
          {
            user_id: payload.user_id,
            file_type: payload.file.mimetype,
          }
        );
        return ResponseBuilder.error<UploadAsistantAssetResponse>(
          createBadRequestError("Only image or PDF files are supported", "file")
        );
      }

      const uploadResult = isImage
        ? await this.cloudinaryService.uploadImage(
            payload.file,
            "asistant-assets"
          )
        : await this.cloudinaryService.uploadFile(
            payload.file,
            "asistant-assets"
          );

      const assetEntity = AsistantAssetEntity.create({
        session_id: payload.session_id ?? null,
        user_id: payload.user_id,
        type: isImage ? AsistantAssetType.IMAGE : AsistantAssetType.PDF,
        url: uploadResult.secure_url,
        mime_type: payload.file.mimetype,
        size_bytes: payload.file.size,
        original_name: payload.file.originalname,
        provider: "cloudinary",
        provider_id: uploadResult.public_id,
      });

      const asset =
        await this.asistantAssetRepository.createEntity(assetEntity);

      this.logger.debug("Asistant asset uploaded", {
        asset_id: asset.id,
        user_id: payload.user_id,
        session_id: payload.session_id ?? null,
        type: asset.type,
        provider: asset.provider,
      });

      return ResponseBuilder.success<UploadAsistantAssetResponse>(
        { asset: asset.toJSON() },
        "Asistant asset uploaded successfully",
        201
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to upload Asistant asset",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<UploadAsistantAssetResponse>(
        createInternalError("Failed to upload Asistant asset")
      );
    }
  }
}

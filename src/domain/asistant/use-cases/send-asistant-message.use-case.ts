import { Injectable } from "@nestjs/common";
import {
  AsistantMessageRole,
  AsistantSessionStatus,
  StructuredLogger,
  createBadRequestError,
  createInternalError,
  createNotFoundError,
  createRequiredError,
  ResponseBuilder,
} from "@/common";
import {
  AsistantAssetRepository,
  AsistantMessageRepository,
  AsistantSessionRepository,
  AsistantSettingsRepository,
  UserRepository,
  GeminiService,
} from "@/infrastructure";
import {
  SendAsistantMessageRequest,
  SendAsistantMessageResponse,
} from "../interfaces";

import {
  AsistantAssetEntity,
  AsistantMessageEntity,
  AsistantSessionEntity,
} from "../entities";
import type { GeminiContent } from "@/infrastructure/provider/gemini/interfaces/gemini.interface";

@Injectable()
export class SendAsistantMessageUseCase {
  private readonly logger = new StructuredLogger(
    SendAsistantMessageUseCase.name
  );

  constructor(
    private readonly asistantSessionRepository: AsistantSessionRepository,
    private readonly asistantMessageRepository: AsistantMessageRepository,
    private readonly asistantAssetRepository: AsistantAssetRepository,
    private readonly asistantSettingsRepository: AsistantSettingsRepository,
    private readonly userRepository: UserRepository,
    private readonly geminiService: GeminiService
  ) {}

  async execute(
    payload: SendAsistantMessageRequest
  ): Promise<SendAsistantMessageResponse> {
    this.logger.debug("Executing Send Asistant Message with payload", {
      payload: {
        ...payload,
        message: payload.message ? `${payload.message.slice(0, 100)}...` : null,
        attachments: payload.attachments?.length ?? 0,
      },
    });
    try {
      if (!payload?.user_id) {
        this.logger.warn(
          "Send Asistant Message failed: Missing user_id in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<SendAsistantMessageResponse>(
          createRequiredError("user_id")
        );
      }

      if (!payload.message) {
        this.logger.warn(
          "Send Asistant Message failed: Missing message in payload",
          {
            user_id: payload.user_id,
          }
        );
        return ResponseBuilder.error<SendAsistantMessageResponse>(
          createRequiredError("message")
        );
      }

      this.logger.debug("Executing Send Asistant Message", {
        user_id: payload.user_id,
        session_id: payload.session_id ?? null,
        subject_id: payload.subject_id ?? null,
        attachments: payload.attachments?.length ?? 0,
        model: payload.model ?? "default",
        message_length: payload.message?.length ?? 0,
        temperature: payload.temperature ?? null,
      });

      const user = await this.userRepository.findById(payload.user_id);
      if (!user) {
        this.logger.warn("Send Asistant Message failed: User not found", {
          user_id: payload.user_id,
        });
        return ResponseBuilder.error<SendAsistantMessageResponse>(
          createNotFoundError("AsistantUser", "user_id")
        );
      }

      let session: AsistantSessionEntity | null = null;
      let isNewSession = false;
      if (payload.session_id) {
        session = await this.asistantSessionRepository.findById(
          payload.session_id
        );
        if (!session || session.userId !== payload.user_id) {
          this.logger.warn(
            "Send Asistant Message failed: Session not found or does not belong to user",
            {
              session_id: payload.session_id,
              user_id: payload.user_id,
            }
          );
          return ResponseBuilder.error<SendAsistantMessageResponse>(
            createNotFoundError("AsistantSession", "session_id")
          );
        }
      }

      if (!session) {
        const title = payload.message.trim().slice(0, 60);
        session = AsistantSessionEntity.create({
          user_id: payload.user_id,
          subject_id: payload.subject_id ?? null,
          title: title || "New Chat",
          status: AsistantSessionStatus.ACTIVE,
          model: payload.model || this.geminiService.defaultModel,
          message_count: 0,
          total_tokens: 0,
          last_message_at: null,
        });
        session = await this.asistantSessionRepository.createEntity(session);
        isNewSession = true;
      }

      this.logger.debug("Asistant session resolved", {
        session_id: session.id!,
        is_new: isNewSession,
        model: session.model,
      });

      const attachments = payload.attachments?.length
        ? await this.asistantAssetRepository.listByIds(payload.attachments)
        : [];

      const promptText = this.buildPrompt(payload.message, attachments);

      const userMessage = await this.asistantMessageRepository.createEntity(
        AsistantMessageEntity.create({
          session_id: session.id!,
          user_id: payload.user_id,
          role: AsistantMessageRole.USER,
          content: payload.message,
          raw: attachments.length
            ? { attachments: attachments.map(asset => asset.toJSON()) }
            : {},
        })
      );

      const history =
        await this.asistantMessageRepository.listLatestBySessionId(
          session.id!,
          20
        );
      const ordered = [...history].reverse();

      const contents: GeminiContent[] = ordered.map(msg => ({
        role: msg.role === AsistantMessageRole.ASSISTANT ? "model" : "user",
        parts: [
          {
            text: msg.id === userMessage.id ? promptText : msg.content,
          },
        ],
      }));

      const settings = await this.asistantSettingsRepository.findByUserId(
        payload.user_id
      );

      const start = Date.now();
      const response = await this.geminiService.generateContent({
        model: payload.model || session.model,
        contents,
        temperature: payload.temperature,
        metadata: settings
          ? {
              confidence_threshold: settings.confidenceThreshold,
              auto_learn: settings.autoLearn,
            }
          : undefined,
      });
      const latencyMs = Date.now() - start;

      if (!response.text) {
        this.logger.warn(
          "Send Asistant Message failed: Asistant did not return a response",
          {
            session_id: session.id!,
            model: payload.model || session.model,
            latency_ms: latencyMs,
          }
        );
        return ResponseBuilder.error<SendAsistantMessageResponse>(
          createBadRequestError("Asistant did not return a response", "message")
        );
      }

      const assistantMessage =
        await this.asistantMessageRepository.createEntity(
          AsistantMessageEntity.create({
            session_id: session.id!,
            user_id: null,
            role: AsistantMessageRole.ASSISTANT,
            content: response.text,
            raw: response.raw,
            model: response.model ?? payload.model ?? session.model,
            tokens: response.usage?.total_tokens ?? null,
            latency_ms: latencyMs,
          })
        );

      const updated = await this.asistantSessionRepository.updateEntity(
        session.id!,
        {
          message_count: (session.messageCount ?? 0) + 2,
          total_tokens:
            (session.totalTokens ?? 0) + (response.usage?.total_tokens ?? 0),
          last_message_at: new Date(),
        }
      );

      this.logger.debug("Asistant response generated", {
        session_id: session.id!,
        model: response.model ?? session.model,
        latency_ms: latencyMs,
        total_tokens: response.usage?.total_tokens ?? null,
      });

      return ResponseBuilder.success<SendAsistantMessageResponse>(
        {
          session: (updated ?? session).toJSON(),
          user_message: userMessage.toJSON(),
          asistant_message: assistantMessage.toJSON(),
        },
        "Asistant response generated successfully",
        200
      ) as any;
    } catch (error) {
      this.logger.error(
        "Failed to send Asistant message",
        error instanceof Error ? error : new Error(String(error))
      );
      return ResponseBuilder.error<SendAsistantMessageResponse>(
        createInternalError("Failed to send Asistant message")
      );
    }
  }

  private buildPrompt(
    message: string,
    attachments: AsistantAssetEntity[]
  ): string {
    if (attachments.length === 0) return message;

    const refs = attachments
      .map(asset => `- ${asset.toJSON().type}: ${asset.toJSON().url}`)
      .join("\n");

    return `${message}\n\nAttachments:\n${refs}`;
  }
}

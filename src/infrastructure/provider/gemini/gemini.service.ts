import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EnvironmentConfig } from "@/config";
import { StructuredLogger } from "@/common";
import type {
  GeminiGeneratePayload,
  GeminiGenerateResult,
} from "./interfaces/gemini.interface";


/** * GeminiService
 * @description Service for interacting with the Gemini API to generate Asistant content.
 */
@Injectable()
export class GeminiService {
  private readonly logger = new StructuredLogger(GeminiService.name);

  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>
  ) {}

  get defaultModel(): string {
    return (
      this.configService.get("gemini.model", { infer: true }) ||
      "gemini-1.5-flash"
    );
  }

  private get apiKey(): string {
    return this.configService.get("gemini.api_key", { infer: true }) || "";
  }

  private get baseUrl(): string {
    return (
      this.configService.get("gemini.base_url", { infer: true }) ||
      "https://generativelanguage.googleapis.com/v1beta"
    );
  }

  async generateContent(
    payload: GeminiGeneratePayload
  ): Promise<GeminiGenerateResult> {
    if (!this.apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    if (typeof fetch !== "function") {
      throw new Error("fetch is not available in the current runtime");
    }

    const model = payload.model || this.defaultModel;
    const url = `${this.baseUrl}/models/${model}:generateContent?key=${this.apiKey}`;

    const body = {
      contents: payload.contents,
      generationConfig: {
        temperature: payload.temperature ?? 0.7,
      },
    };

    this.logger.info("Sending Gemini request", {
      model,
      temperature: body.generationConfig.temperature,
      contentCount: payload.contents.length,
    });

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const raw = (await response.json()) as any;

    if (!response.ok) {
      const message = raw?.error?.message || response.statusText;
      this.logger.error("Gemini request failed", raw);
      throw new Error(`Gemini API error: ${message}`);
    }

    const parts = raw?.candidates?.[0]?.content?.parts || [];
    const text = parts
      .map((part: any) => part.text)
      .filter(Boolean)
      .join("");

    const usage = raw?.usageMetadata
      ? {
          prompt_tokens: raw.usageMetadata.promptTokenCount,
          response_tokens: raw.usageMetadata.candidatesTokenCount,
          total_tokens: raw.usageMetadata.totalTokenCount,
        }
      : undefined;

    return {
      text,
      raw,
      usage,
      model,
    };
  }
}

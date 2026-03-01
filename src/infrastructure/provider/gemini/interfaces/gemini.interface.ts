export interface GeminiContentPart {
  text: string;
}

export interface GeminiContent {
  role: "user" | "model";
  parts: GeminiContentPart[];
}

export interface GeminiGeneratePayload {
  model?: string;
  contents: GeminiContent[];
  temperature?: number;
  metadata?: Record<string, any>;
}

export interface GeminiGenerateResult {
  text: string;
  raw: Record<string, any>;
  usage?: {
    prompt_tokens?: number;
    response_tokens?: number;
    total_tokens?: number;
  };
  model?: string;
}

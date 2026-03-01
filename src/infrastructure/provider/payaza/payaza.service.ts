import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EnvironmentConfig } from "@/config";
import * as crypto from "crypto";

/**
 * PayazaService
 * @description Service for handling Payaza webhook signature verification.
 */
@Injectable()
export class PayazaService {
  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>
  ) {}

  private get secretKey(): string {
    return this.configService.get("payaza.secret_key", { infer: true }) || "";
  }

  private get signatureHeader(): string {
    return (
      this.configService.get("payaza.signature_header", { infer: true }) ||
      "x-payaza-signature"
    );
  }

  get baseUrl(): string {
    return (
      this.configService.get("payaza.base_url", { infer: true }) ||
      "https://api.payaza.africa"
    );
  }

  get authorization(): string {
    return (
      this.configService.get("payaza.authorization", { infer: true }) || ""
    );
  }

  extractSignature(headers: Record<string, any>): string | undefined {
    const headerKey = this.signatureHeader.toLowerCase();
    const direct = headers[headerKey];
    if (typeof direct === "string") return direct;

    const altKeys = [
      headerKey.replace(/_/g, "-"),
      "x-payaza-signature",
      "payaza-signature",
      "x-signature",
    ];

    for (const key of altKeys) {
      const value = headers[key];
      if (typeof value === "string") return value;
    }

    return undefined;
  }

  verifySignature(rawBody: string, signature: string): boolean {
    if (!rawBody || !signature || !this.secretKey) return false;

    const computed = crypto
      .createHmac("sha512", this.secretKey)
      .update(rawBody, "utf8")
      .digest("base64");

    const expected = Buffer.from(computed);
    const received = Buffer.from(signature);

    if (expected.length !== received.length) {
      return false;
    }

    return crypto.timingSafeEqual(expected, received);
  }
}

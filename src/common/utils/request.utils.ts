import { Request } from "express";

/**
 * Request Utility Functions
 */

interface GrpcLoginRequest {
  email?: string;
  phone_number?: string;
  password: string;
  device_info: string;
  ip_address: string;
}

export class RequestUtils {
  /**
   * Extract client IP address from request
   */
  static getClientIp(request: Request): string {
    const xForwardedFor = request.headers["x-forwarded-for"];
    const xRealIp = request.headers["x-real-ip"];
    const socketRemoteAddress = request.socket.remoteAddress;

    if (xForwardedFor) {
      // X-Forwarded-For can contain multiple IPs, get the first one
      const ips = Array.isArray(xForwardedFor)
        ? xForwardedFor[0]
        : xForwardedFor;
      return ips.split(",")[0].trim();
    }

    if (xRealIp) {
      return Array.isArray(xRealIp) ? xRealIp[0] : xRealIp;
    }

    return socketRemoteAddress || "unknown";
  }

  /**
   * Extract client IP address from headers object
   */
  static getClientIpFromHeaders(
    headers?: Record<string, string | string[]>
  ): string {
    if (!headers) return "127.0.0.1";

    const getHeaderValue = (
      value: string | string[] | undefined
    ): string | undefined => {
      if (Array.isArray(value)) return value[0];
      return value;
    };

    return (
      getHeaderValue(headers["x-forwarded-for"])?.split(",")[0] ||
      getHeaderValue(headers["x-real-ip"]) ||
      getHeaderValue(headers["cf-connecting-ip"]) ||
      "127.0.0.1"
    );
  }

  /**
   * Extract user agent from request
   */
  static getUserAgent(request: Request): string {
    return request.headers["user-agent"] || "unknown";
  }

  /**
   * Get request ID from headers or generate one
   */
  static getRequestId(request: Request): string {
    const requestId = request.headers["x-request-id"];
    if (requestId) {
      return Array.isArray(requestId) ? requestId[0] : requestId;
    }

    // Generate a new request ID
    return `req-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
  }

  /**
   * Extract pagination parameters from query
   */
  static getPaginationParams(query: Record<string, string | undefined>): {
    page: number;
    limit: number;
    offset: number;
  } {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
    const offset = (page - 1) * limit;

    return { page, limit, offset };
  }

  /**
   * Extract sort parameters from query
   */
  static getSortParams(query: Record<string, string | undefined>): {
    sort_by?: string;
    sort_order: "asc" | "desc";
  } {
    const sort_by = query.sortBy;
    const sort_order = query.sortOrder === "desc" ? "desc" : "asc";

    return { sort_by, sort_order };
  }

  /**
   * Extract filter parameters from query (excluding pagination and sort)
   */
  static getFilterParams(
    query: Record<string, string | undefined>
  ): Record<string, string | undefined> {
    const excludeFields = ["page", "limit", "sortBy", "sortOrder"];
    const filters: Record<string, string | undefined> = {};

    Object.keys(query).forEach(key => {
      if (
        !excludeFields.includes(key) &&
        query[key] !== undefined &&
        query[key] !== ""
      ) {
        filters[key] = query[key];
      }
    });

    return filters;
  }

  /**
   * Check if request accepts JSON response
   */
  static acceptsJson(request: Request): boolean {
    const acceptHeader = request.headers.accept || "";
    return (
      acceptHeader.includes("application/json") || acceptHeader.includes("*/*")
    );
  }

  /**
   * Get request protocol (http or https)
   */
  static getProtocol(request: Request): string | string[] {
    return request.headers["x-forwarded-proto"] || request.protocol;
  }

  /**
   * Get full request URL
   */
  static getFullUrl(request: Request): string {
    const protocol = this.getProtocol(request);
    const host = request.headers.host;
    const url = request.originalUrl || request.url;

    return `${protocol}://${host}${url}`;
  }

  /**
   * Check if request is from mobile device
   */
  static isMobileDevice(request: Request): boolean {
    const userAgent = this.getUserAgent(request).toLowerCase();
    const mobileKeywords = ["mobile", "android", "iphone", "ipad", "tablet"];

    return mobileKeywords.some(keyword => userAgent.includes(keyword));
  }

  /**
   * Extract language preference from Accept-Language header
   */
  static getPreferredLanguage(request: Request): string {
    const acceptLanguage = request.headers["accept-language"];

    if (!acceptLanguage) {
      return "en";
    }

    // Parse Accept-Language header and get the first language
    const languages = acceptLanguage.split(",").map(lang => {
      const parts = lang.trim().split(";");
      return parts[0];
    });

    return languages[0] || "en";
  }

  /**
   * Get device info from request headers
   */
  static getDeviceInfo(headers?: Record<string, string | string[]>): string {
    if (!headers) return "unknown";

    const userAgent = this.getHeaderValue(headers["user-agent"]);

    if (!userAgent) return "web-browser";

    const ua = userAgent.toLowerCase();

    if (
      ua.includes("mobile") ||
      ua.includes("android") ||
      ua.includes("iphone")
    ) {
      return "mobile-browser";
    }

    if (ua.includes("tablet") || ua.includes("ipad")) {
      return "tablet-browser";
    }

    return "web-browser";
  }

  /**
   * Enrich request with context data calls
   */
  static enrichRequest<T extends object>(
    request: T,
    headers?: Record<string, string | string[]>
  ): T & { device_info: string; ip_address: string } {
    return {
      ...request,
      device_info: this.getDeviceInfo(headers),
      ip_address: this.getClientIpFromHeaders(headers),
    };
  }

  /**
   * Transform login DTO to login request format
   * Detects if identifier is email or phone number and maps accordingly
   */
  static transformToLoginRequest(
    loginDto: { identifier: string; password: string },
    headers?: Record<string, string | string[]>
  ): GrpcLoginRequest {
    const isEmail = loginDto.identifier.includes("@");

    return {
      ...(isEmail
        ? { email: loginDto.identifier }
        : { phone_number: loginDto.identifier }),
      password: loginDto.password,
      device_info: this.getDeviceInfo(headers),
      ip_address: this.getClientIpFromHeaders(headers),
    };
  }

  /**
   * Helper to get header value (handle string | string[])
   */
  private static getHeaderValue(
    value: string | string[] | undefined
  ): string | undefined {
    if (Array.isArray(value)) return value[0];
    return value;
  }
}

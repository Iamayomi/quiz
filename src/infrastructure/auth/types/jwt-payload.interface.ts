/**
 * JWT Token Payload Interface - Google Cloud Standard Claims
 * Following RFC 7519 and Google Cloud IAM patterns
 */
export interface JwtPayload {
  sub: string; // Subject (User ID) - RFC 7519
  email?: string; // User email
  iss?: string; // Issuer - RFC 7519
  roles: string[];
  exp?: number; // Expiration - RFC 7519
  iat?: number; // Issued at - RFC 7519
  scope?: string[]; // OAuth 2.0 scopes
  [key: string]: unknown; // Allow additional claims
}

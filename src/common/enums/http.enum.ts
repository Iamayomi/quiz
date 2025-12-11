/**
 * HTTP Related Enumerations
 */

/**
 * HTTP Status Codes
 */
export enum HttpStatus {
  // 2xx Success
  OK = 200,
  CREATED = 201,
  ACCEPTED = 202,
  NO_CONTENT = 204,

  // 3xx Redirection
  NOT_MODIFIED = 304,

  // 4xx Client Errors
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  METHOD_NOT_ALLOWED = 405,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,

  // 5xx Server Errors
  INTERNAL_SERVER_ERROR = 500,
  NOT_IMPLEMENTED = 501,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504,
}

/**
 * HTTP Methods
 */
export enum HttpMethod {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  DELETE = "DELETE",
  PATCH = "PATCH",
  OPTIONS = "OPTIONS",
  HEAD = "HEAD",
}

/**
 * Content Types
 */
export enum ContentType {
  JSON = "application/json",
  XML = "application/xml",
  FORM_URLENCODED = "application/x-www-form-urlencoded",
  MULTIPART_FORM_DATA = "multipart/form-data",
  TEXT_PLAIN = "text/plain",
  TEXT_HTML = "text/html",
  TEXT_CSV = "text/csv",
  APPLICATION_PDF = "application/pdf",
  APPLICATION_EXCEL = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
}

/**
 * Cache Control Directives
 */
export enum CacheControl {
  NO_CACHE = "no-cache",
  NO_STORE = "no-store",
  MUST_REVALIDATE = "must-revalidate",
  PUBLIC = "public",
  PRIVATE = "private",
  MAX_AGE = "max-age",
}

/**
 * CORS Headers
 */
export enum CorsHeader {
  ACCESS_CONTROL_ALLOW_ORIGIN = "Access-Control-Allow-Origin",
  ACCESS_CONTROL_ALLOW_METHODS = "Access-Control-Allow-Methods",
  ACCESS_CONTROL_ALLOW_HEADERS = "Access-Control-Allow-Headers",
  ACCESS_CONTROL_EXPOSE_HEADERS = "Access-Control-Expose-Headers",
  ACCESS_CONTROL_ALLOW_CREDENTIALS = "Access-Control-Allow-Credentials",
  ACCESS_CONTROL_MAX_AGE = "Access-Control-Max-Age",
}

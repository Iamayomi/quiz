/**
 * Standard Message Constants
 */

/**
 * Success Messages
 */
export const SUCCESS_MESSAGES = {
  // Generic
  OPERATION_SUCCESSFUL: "Operation completed successfully",
  REQUEST_PROCESSED: "Request processed successfully",
  DATA_RETRIEVED: "Data retrieved successfully",

  // CRUD Operations
  CREATED_SUCCESSFULLY: "Resource created successfully",
  UPDATED_SUCCESSFULLY: "Resource updated successfully",
  DELETED_SUCCESSFULLY: "Resource deleted successfully",

  // Authentication
  LOGIN_SUCCESSFUL: "Login successful",
  LOGOUT_SUCCESSFUL: "Logout successful",
  TOKEN_REFRESHED: "Token refreshed successfully",
  PASSWORD_CHANGED: "Password changed successfully",
  ACCOUNT_VERIFIED: "Account verified successfully",

  // File Operations
  FILE_UPLOADED: "File uploaded successfully",
  FILE_DELETED: "File deleted successfully",
  FILE_PROCESSED: "File processed successfully",

  // Email/SMS
  EMAIL_SENT: "Email sent successfully",
  SMS_SENT: "SMS sent successfully",
  NOTIFICATION_SENT: "Notification sent successfully",
} as const;

/**
 * Error Messages
 */
export const ERROR_MESSAGES = {
  // Generic
  INTERNAL_SERVER_ERROR: "An internal server error occurred",
  SERVICE_UNAVAILABLE: "Service is temporarily unavailable",
  REQUEST_TIMEOUT: "Request timed out",
  INVALID_REQUEST: "Invalid request format",

  // Validation
  VALIDATION_FAILED: "Validation failed",
  REQUIRED_FIELD_MISSING: "Required field is missing",
  INVALID_EMAIL_FORMAT: "Invalid email format",
  INVALID_PHONE_FORMAT: "Invalid phone number format",
  INVALID_DATE_FORMAT: "Invalid date format",
  INVALID_UUID_FORMAT: "Invalid UUID format",
  VALUE_TOO_LONG: "Value exceeds maximum length",
  VALUE_TOO_SHORT: "Value is below minimum length",

  // Authentication
  INVALID_CREDENTIALS: "Invalid email or password",
  TOKEN_EXPIRED: "Authentication token has expired",
  TOKEN_INVALID: "Invalid authentication token",
  UNAUTHORIZED_ACCESS: "Unauthorized access",
  INSUFFICIENT_PERMISSIONS: "Insufficient permissions",
  ACCOUNT_LOCKED: "Account is locked due to multiple failed login attempts",
  ACCOUNT_DISABLED: "Account is disabled",
  PASSWORD_TOO_WEAK: "Password does not meet security requirements",

  // Resource Management
  RESOURCE_NOT_FOUND: "Requested resource not found",
  RESOURCE_ALREADY_EXISTS: "Resource already exists",
  RESOURCE_CONFLICT: "Resource conflict detected",
  RESOURCE_LOCKED: "Resource is currently locked",
  RESOURCE_DELETED: "Resource has been deleted",

  // Rate Limiting
  RATE_LIMIT_EXCEEDED: "Rate limit exceeded. Please try again later",
  TOO_MANY_REQUESTS: "Too many requests. Please slow down",
  QUOTA_EXCEEDED: "Request quota exceeded",

  // File Operations
  FILE_TOO_LARGE: "File size exceeds maximum allowed limit",
  INVALID_FILE_TYPE: "File type is not supported",
  FILE_UPLOAD_FAILED: "File upload failed",
  FILE_NOT_FOUND: "File not found",
  FILE_CORRUPTED: "File appears to be corrupted",

  // Database
  DATABASE_CONNECTION_FAILED: "Database connection failed",
  DATABASE_QUERY_FAILED: "Database query failed",
  DUPLICATE_ENTRY: "Duplicate entry detected",
  FOREIGN_KEY_CONSTRAINT: "Foreign key constraint violation",

  // External Services
  EXTERNAL_SERVICE_ERROR: "External service error",
  GRPC_CONNECTION_FAILED: "gRPC service connection failed",
  PAYMENT_GATEWAY_ERROR: "Payment gateway error",
  EMAIL_SERVICE_ERROR: "Email service error",
  SMS_SERVICE_ERROR: "SMS service error",

  // Business Logic
  INVALID_OPERATION: "Invalid operation",
  BUSINESS_RULE_VIOLATION: "Business rule violation",
  OPERATION_NOT_ALLOWED: "Operation not allowed",
  PRECONDITION_FAILED: "Precondition failed",
} as const;

/**
 * Validation Messages
 */
// TODO : REMOVE ONCE WE USE NESTJS VALIDATION PIPE
export const VALIDATION_MESSAGES = {
  // Common
  IS_REQUIRED: "This field is required",
  IS_OPTIONAL: "This field is optional",
  INVALID_FORMAT: "Invalid format",

  // String Validation
  MIN_LENGTH: (min: number) => `Minimum length is ${min} characters`,
  MAX_LENGTH: (max: number) => `Maximum length is ${max} characters`,
  EXACT_LENGTH: (length: number) => `Must be exactly ${length} characters`,

  // Number Validation
  MIN_VALUE: (min: number) => `Minimum value is ${min}`,
  MAX_VALUE: (max: number) => `Maximum value is ${max}`,
  MUST_BE_POSITIVE: "Must be a positive number",
  MUST_BE_INTEGER: "Must be an integer",

  // Array Validation
  MIN_ITEMS: (min: number) => `Minimum ${min} items required`,
  MAX_ITEMS: (max: number) => `Maximum ${max} items allowed`,
  UNIQUE_ITEMS: "All items must be unique",

  // Date Validation
  INVALID_DATE: "Invalid date",
  DATE_IN_PAST: "Date must be in the past",
  DATE_IN_FUTURE: "Date must be in the future",
  DATE_RANGE_INVALID: "Invalid date range",

  // Enum Validation
  INVALID_ENUM_VALUE: (values: string[]) =>
    `Must be one of: ${values.join(", ")}`,

  // File Validation
  INVALID_FILE_TYPE: (types: string[]) =>
    `File type must be one of: ${types.join(", ")}`,
  FILE_SIZE_EXCEEDED: (maxSize: string) =>
    `File size must not exceed ${maxSize}`,
} as const;

/**
 * Information Messages
 */
export const INFO_MESSAGES = {
  PROCESSING_REQUEST: "Processing your request...",
  UPLOAD_IN_PROGRESS: "File upload in progress...",
  SENDING_EMAIL: "Sending email...",
  SENDING_SMS: "Sending SMS...",
  CONNECTING_TO_SERVICE: "Connecting to service...",
  VALIDATING_DATA: "Validating data...",
  SAVING_CHANGES: "Saving changes...",
  LOADING_DATA: "Loading data...",
  SEARCHING: "Searching...",
  GENERATING_REPORT: "Generating report...",
} as const;

/**
 * Warning Messages
 */
export const WARNING_MESSAGES = {
  DATA_WILL_BE_DELETED: "This action will permanently delete the data",
  CANNOT_UNDO_ACTION: "This action cannot be undone",
  UNSAVED_CHANGES: "You have unsaved changes",
  SESSION_EXPIRING: "Your session is about to expire",
  MAINTENANCE_MODE: "System is in maintenance mode",
  DEPRECATED_ENDPOINT: "This endpoint is deprecated",
  RATE_LIMIT_WARNING: "You are approaching your rate limit",
} as const;

/**
 * Centralized Error Definitions for REST API
 * Single source of truth for all error types across all domains
 */

export type ErrorDefinition = {
  message: string;
  code: string;
  statusCode: number;
  validationErrors?: Array<{
    field: string;
    description: string;
  }>;
};

/**
 * Helper functions to generate common error patterns
 * Use these directly in use cases instead of maintaining a lookup table
 */
export const createNotFoundError = (
  entityName: string,
  field: string,
  customMessage?: string
): ErrorDefinition => ({
  message: customMessage || `${entityName} not found`,
  code: "NOT_FOUND",
  statusCode: 404,
  validationErrors: [
    {
      field,
      description: `${entityName} with ${field} does not exist`,
    },
  ],
});

export const createRequiredError = (
  fieldName: string,
  customMessage?: string
): ErrorDefinition => ({
  message: customMessage || `${fieldName} is required`,
  code: "INVALID_ARGUMENT",
  statusCode: 400,
  validationErrors: [
    {
      field: fieldName,
      description: `${fieldName} must be provided`,
    },
  ],
});

export const createAlreadyExistsError = (
  entityName: string,
  field: string,
  customMessage?: string
): ErrorDefinition => ({
  message: customMessage || `${entityName} already exists`,
  code: "ALREADY_EXISTS",
  statusCode: 409,
  validationErrors: [
    {
      field,
      description: `A ${entityName.toLowerCase()} with this ${field} already exists`,
    },
  ],
});

export const createPermissionDeniedError = (
  message: string,
  field: string = "access"
): ErrorDefinition => ({
  message,
  code: "PERMISSION_DENIED",
  statusCode: 403,
  validationErrors: [
    {
      field,
      description: message,
    },
  ],
});

export const createUnauthenticatedError = (
  message: string,
  field: string = "credentials"
): ErrorDefinition => ({
  message,
  code: "UNAUTHENTICATED",
  statusCode: 401,
  validationErrors: [
    {
      field,
      description: message,
    },
  ],
});

export const createInvalidError = (
  field: string,
  message: string
): ErrorDefinition => ({
  message: `Invalid ${field}`,
  code: "INVALID_ARGUMENT",
  statusCode: 400,
  validationErrors: [
    {
      field,
      description: message,
    },
  ],
});

export const createInternalError = (
  message: string,
  field: string = "system"
): ErrorDefinition => ({
  message,
  code: "INTERNAL",
  statusCode: 500,
  validationErrors: [
    {
      field,
      description: "An unexpected error occurred",
    },
  ],
});

export const createConflictError = (
  message: string,
  field: string = "resource"
): ErrorDefinition => ({
  message,
  code: "CONFLICT",
  statusCode: 409,
  validationErrors: [
    {
      field,
      description: message,
    },
  ],
});

export const createBadRequestError = (
  message: string,
  field?: string
): ErrorDefinition => ({
  message,
  code: "BAD_REQUEST",
  statusCode: 400,
  validationErrors: field
    ? [
        {
          field,
          description: message,
        },
      ]
    : undefined,
});

export const createForbiddenError = (
  message: string,
  field: string = "access"
): ErrorDefinition => ({
  message,
  code: "FORBIDDEN",
  statusCode: 403,
  validationErrors: field ? [{ field, description: message }] : undefined,
});

/**
 * Default internal error - used as fallback
 */
export const INTERNAL_ERROR = createInternalError(
  "An error occurred processing the request"
);

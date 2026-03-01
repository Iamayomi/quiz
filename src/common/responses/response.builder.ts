/**
 * Response Builder for REST API
 * Builds standardized REST responses matching ResponseInterceptor format
 */
export class ResponseBuilder {
  /**
   * Build success response with data
   */
  static success<T extends Record<string, any>>(
    data: T,
    message: string = "Success",
    statusCode: number = 200,
    path?: string,
    requestId?: string
  ): {
    statusCode: number;
    message: string;
    data: T;
    timestamp?: number;
    path?: string;
    requestId?: string;
  } {
    return {
      statusCode,
      message,
      data,
      timestamp: new Date().getTime(),
      path,
      requestId,
    };
  }

  /**
   * Build string response
   */
  static stringResponse(
    response: string,
    statusCode: number = 200,
    path?: string,
    requestId?: string
  ) {
    return {
      statusCode,
      response,
      timestamp: new Date().getTime(),
      path,
      requestId,
    };
  }

  /**
   * Build error response with generic type support
   * Accepts either ErrorDefinition object or legacy string message
   */
  static error<TResponse = any>(
    errorDefOrType: any,
    statusCode?: number,
    data?: any,
    path?: string,
    requestId?: string
  ): TResponse {
    // If string, treat as legacy (for backward compatibility)
    // Otherwise use the object directly as ErrorDefinition
    const errorDef =
      typeof errorDefOrType === "string"
        ? {
            message: errorDefOrType,
            // eslint-disable-next-line prefer-rest-params
            code: arguments[1], // code parameter (legacy)
            // eslint-disable-next-line prefer-rest-params
            statusCode: arguments[2], // statusCode parameter (legacy)
          }
        : errorDefOrType;

    return {
      statusCode: errorDef.statusCode,
      message: errorDef.message,
      code: errorDef.code,
      ...(data && { data }),
      ...(errorDef.validationErrors && {
        validationErrors: errorDef.validationErrors,
      }),
      timestamp: new Date().toISOString(),
      path,
      requestId,
    } as TResponse;
  }

  /**
   * Build validation error response
   */
  static validationError(
    message: string,
    validationErrors: Array<{ field: string; description: string }> = [],
    statusCode: number = 400,
    path?: string,
    requestId?: string
  ) {
    return {
      statusCode,
      message,
      code: "INVALID_ARGUMENT",
      data: {
        validation_errors: validationErrors,
      },
      timestamp: new Date().getTime(),
      path,
      requestId,
    };
  }

  /**
   * Build paginated response
   */
  static paginated<T = any>(
    data: T[],
    total: number,
    page: number,
    limit: number,
    message: string = "Success",
    statusCode: number = 200,
    path?: string,
    requestId?: string
  ) {
    return {
      statusCode,
      message,
      data: {
        items: data,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
      timestamp: new Date().getTime(),
      path,
      requestId,
    };
  }

  /**
   * Build not found error response with generic type support
   */
  static notFound<TResponse = any>(
    message: string = "Resource not found",
    path?: string,
    requestId?: string
  ): TResponse {
    return this.error<TResponse>(
      {
        message,
        code: "NOT_FOUND",
        statusCode: 404,
      },
      404,
      undefined,
      path,
      requestId
    );
  }

  /**
   * Build unauthorized error response with generic type support
   */
  static unauthorized<TResponse = any>(
    message: string = "Unauthorized",
    path?: string,
    requestId?: string
  ): TResponse {
    return this.error<TResponse>(
      {
        message,
        code: "UNAUTHENTICATED",
        statusCode: 401,
      },
      401,
      undefined,
      path,
      requestId
    );
  }

  /**
   * Build forbidden error response with generic type support
   */
  static forbidden<TResponse = any>(
    message: string = "Forbidden",
    path?: string,
    requestId?: string
  ): TResponse {
    return this.error<TResponse>(
      {
        message,
        code: "PERMISSION_DENIED",
        statusCode: 403,
      },
      403,
      undefined,
      path,
      requestId
    );
  }

  /**
   * Build conflict error response with generic type support
   */
  static conflict<TResponse = any>(
    message: string = "Resource already exists",
    data?: any,
    path?: string,
    requestId?: string
  ): TResponse {
    return this.error<TResponse>(
      {
        message,
        code: "ALREADY_EXISTS",
        statusCode: 409,
      },
      409,
      data,
      path,
      requestId
    );
  }

  /**
   * Build internal server error response with generic type support
   */
  static internalError<TResponse = any>(
    message: string = "Internal server error",
    path?: string,
    requestId?: string
  ): TResponse {
    return this.error<TResponse>(
      {
        message,
        code: "INTERNAL",
        statusCode: 500,
      },
      500,
      undefined,
      path,
      requestId
    );
  }
}

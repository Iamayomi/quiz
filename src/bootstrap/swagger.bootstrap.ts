import { INestApplication, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from "@nestjs/swagger";
import fs from "fs";
import { EnvironmentConfig } from "../config";
import { ISwaggerBootstrap } from "./interfaces/bootstrap.interface";

/**
 * Swagger Bootstrap Service
 * Handles Swagger/OpenAPI documentation setup
 */
@Injectable()
export class SwaggerBootstrap implements ISwaggerBootstrap {
  private readonly logger = new Logger(SwaggerBootstrap.name);

  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>
  ) {}

  /**
   * Setup Swagger documentation
   */
  setupSwagger(app: INestApplication): void {
    if (!this.isSwaggerEnabled()) {
      this.logger.log("📖 Swagger documentation is disabled");
      return;
    }

    try {
      const config = this.getSwaggerConfig();
      const document = SwaggerModule.createDocument(app, config);

      const swaggerConfig = this.configService.get("swagger")!;
      const _appConfig = this.configService.get("app")!;

      SwaggerModule.setup(swaggerConfig.path, app, document, {
        swaggerOptions: {
          persistAuthorization: true,
          tagsSorter: "alpha",
          operationsSorter: "alpha",
          docExpansion: "none",
          filter: true,
          showRequestDuration: true,
          tryItOutEnabled: true,
        },
        customSiteTitle: "Elevot API Documentation",
        customfavIcon: "/favicon.ico",
        customCss: `
          .swagger-ui .topbar { display: none }
          .swagger-ui .info { margin: 20px 0 }
          .swagger-ui .scheme-container { margin: 20px 0 }
          .swagger-ui .info .title { color: #0e1e86ff }
        `,
        customCssUrl: "",
      });

      // Log a generic path (works behind proxies); UI served at /{path}
      this.logger.log(
        `📚 Swagger documentation mounted at: /${swaggerConfig.path}`
      );
    } catch (error) {
      this.logger.error("Failed to setup Swagger documentation:", error);
    }
  }

  /**
   * Get Swagger configuration
   */
  getSwaggerConfig(): Omit<OpenAPIObject, "paths"> {
    const swaggerConfig = this.configService.get("swagger")!;

    // Enhanced description with error response documentation
    const description = `
${swaggerConfig.description}

## API Response Format

All endpoints follow a consistent response structure with a \`base\` object containing metadata.

### Success Response
Each endpoint documents its specific success response. The response structure is shown in the endpoint's "Responses" section.

### Error Responses

All endpoints may return the following error responses. Error schemas are defined once and apply to all endpoints:

#### 400 Bad Request
Returned when the request contains invalid data or fails validation.
- **Code**: \`INVALID_ARGUMENT\`
- **Example**: Missing required fields, invalid data types, or malformed request body
- **Schema**: See \`ErrorBadRequest\` in Components/Schemas

#### 401 Unauthorized
Returned when authentication is missing or invalid.
- **Code**: \`UNAUTHENTICATED\`
- **Example**: Missing JWT token, expired token, or invalid credentials
- **Schema**: See \`ErrorUnauthorized\` in Components/Schemas

#### 403 Forbidden
Returned when the user lacks permission to access the resource.
- **Code**: \`FORBIDDEN\`
- **Example**: Attempting to access admin endpoints without admin role
- **Schema**: See \`ErrorForbidden\` in Components/Schemas

#### 404 Not Found
Returned when the requested resource does not exist.
- **Code**: \`NOT_FOUND\`
- **Example**: User ID, organization ID, or other resource not found
- **Schema**: See \`ErrorNotFound\` in Components/Schemas

#### 409 Conflict
Returned when the request conflicts with existing data.
- **Code**: \`ALREADY_EXISTS\`
- **Example**: Email already registered, duplicate resource creation
- **Schema**: See \`ErrorConflict\` in Components/Schemas

#### 422 Unprocessable Entity
Returned when business logic validation fails.
- **Code**: \`UNPROCESSABLE_ENTITY\`
- **Example**: Invalid state transitions, business rule violations
- **Schema**: See \`ErrorUnprocessableEntity\` in Components/Schemas

#### 429 Too Many Requests
Returned when rate limits are exceeded.
- **Code**: \`TOO_MANY_REQUESTS\`
- **Example**: Too many API calls in a short period
- **Schema**: See \`ErrorTooManyRequests\` in Components/Schemas

#### 500 Internal Server Error
Returned when an unexpected server error occurs.
- **Code**: \`INTERNAL\`
- **Example**: Database connection failures, unhandled exceptions
- **Schema**: See \`ErrorInternalServerError\` in Components/Schemas

#### 503 Service Unavailable
Returned when the service is temporarily unavailable.
- **Code**: \`SERVICE_UNAVAILABLE\`
- **Example**: Service maintenance, downstream service failures
- **Schema**: See \`ErrorServiceUnavailable\` in Components/Schemas

---

**Note**: Individual endpoints only document their success responses. All error response formats are standardized and documented above.
    `.trim();

    const config = new DocumentBuilder()
      .setTitle(swaggerConfig.title)
      .setDescription(description)
      .setVersion(swaggerConfig.version)
      .setContact("ELEVOT Development Team", "https://elevot.com", "dev@elevot.com")
      .setLicense("UNLICENSED", "https://opensource.org/licenses/UNLICENSED")
      // Use relative server so Swagger "Try it out" uses current origin in any environment
      .addServer("/", "Current Origin")
      .addBearerAuth(
        {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          name: "Authorization",
          description:
            "JWT token for user authentication. Format: Bearer {token}",
          in: "header",
        },
        "JWT-auth"
      )
      .addApiKey(
        {
          type: "apiKey",
          name: "X-API-Key",
          in: "header",
          description:
            "API Key for service-to-service communication and admin operations",
        },
        "API-Key"
      )
      .build();

    // Add global error response schemas
    config.components = config.components || {};
  //   config.components.schemas = {
  //     ...config.components.schemas,
  //     ErrorBadRequest: {
  //       type: "object",
  //       properties: {
  //         base: {
  //           type: "object",
  //           properties: {
  //             success: { type: "boolean", example: false },
  //             message: { type: "string", example: "Validation failed" },
  //             code: { type: "string", example: "INVALID_ARGUMENT" },
  //             timestamp: {
  //               type: "string",
  //               format: "date-time",
  //               example: "2025-09-08T11:30:00.789Z",
  //             },
  //             correlation_id: {
  //               type: "string",
  //               example: "95849c9d-aa06-47c4-90e9-cf5f38b86330",
  //             },
  //             validation_errors: {
  //               type: "array",
  //               items: {
  //                 type: "object",
  //                 properties: {
  //                   field: { type: "string", example: "full_name" },
  //                   message: {
  //                     type: "string",
  //                     example: "Full name is required",
  //                   },
  //                 },
  //               },
  //             },
  //             meta: {
  //               type: "object",
  //               properties: {
  //                 service_name: { type: "string", example: "elevot" },
  //                 service_version: { type: "string", example: "1.0.0" },
  //                 request_id: { type: "string", example: "req-12346" },
  //                 processing_time_ms: { type: "string", example: "89" },
  //               },
  //             },
  //           },
  //         },
  //       },
  //     },
  //     ErrorUnauthorized: {
  //       type: "object",
  //       properties: {
  //         base: {
  //           type: "object",
  //           properties: {
  //             success: { type: "boolean", example: false },
  //             message: { type: "string", example: "Authentication required" },
  //             code: { type: "string", example: "UNAUTHENTICATED" },
  //             timestamp: {
  //               type: "string",
  //               format: "date-time",
  //               example: "2025-09-08T11:30:00.789Z",
  //             },
  //             correlation_id: {
  //               type: "string",
  //               example: "95849c9d-aa06-47c4-90e9-cf5f38b86330",
  //             },
  //             meta: {
  //               type: "object",
  //               properties: {
  //                 service_name: { type: "string", example: "elevot" },
  //                 service_version: { type: "string", example: "1.0.0" },
  //                 request_id: { type: "string", example: "req-12348" },
  //                 processing_time_ms: { type: "string", example: "12" },
  //               },
  //             },
  //           },
  //         },
  //       },
  //     },
  //     ErrorForbidden: {
  //       type: "object",
  //       properties: {
  //         success: { type: "boolean", example: false },
  //         message: { type: "string", example: "Request failed" },
  //         error: {
  //           type: "object",
  //           properties: {
  //             code: { type: "string", example: "FORBIDDEN" },
  //             message: { type: "string", example: "Insufficient permissions" },
  //             timestamp: {
  //               type: "string",
  //               format: "date-time",
  //               example: "2024-01-15T10:30:00Z",
  //             },
  //             correlation_id: {
  //               type: "string",
  //               example: "req-123e4567-e89b-12d3-a456-426614174000",
  //             },
  //             service: { type: "string", example: "elevot" },
  //           },
  //         },
  //       },
  //     },
  //     ErrorNotFound: {
  //       type: "object",
  //       properties: {
  //         success: { type: "boolean", example: false },
  //         message: { type: "string", example: "Request failed" },
  //         error: {
  //           type: "object",
  //           properties: {
  //             code: { type: "string", example: "NOT_FOUND" },
  //             message: { type: "string", example: "Resource not found" },
  //             timestamp: {
  //               type: "string",
  //               format: "date-time",
  //               example: "2024-01-15T10:30:00Z",
  //             },
  //             correlation_id: {
  //               type: "string",
  //               example: "req-123e4567-e89b-12d3-a456-426614174000",
  //             },
  //             service: { type: "string", example: "elevot" },
  //           },
  //         },
  //       },
  //     },
  //     ErrorConflict: {
  //       type: "object",
  //       properties: {
  //         base: {
  //           type: "object",
  //           properties: {
  //             success: { type: "boolean", example: false },
  //             message: {
  //               type: "string",
  //               example: "Email address already registered",
  //             },
  //             code: { type: "string", example: "ALREADY_EXISTS" },
  //             timestamp: {
  //               type: "string",
  //               format: "date-time",
  //               example: "2025-09-08T11:30:00.789Z",
  //             },
  //             correlation_id: {
  //               type: "string",
  //               example: "95849c9d-aa06-47c4-90e9-cf5f38b86330",
  //             },
  //             meta: {
  //               type: "object",
  //               properties: {
  //                 service_name: { type: "string", example: "elevot" },
  //                 service_version: { type: "string", example: "1.0.0" },
  //                 request_id: { type: "string", example: "req-12347" },
  //                 processing_time_ms: { type: "string", example: "156" },
  //               },
  //             },
  //           },
  //         },
  //       },
  //     },
  //     ErrorUnprocessableEntity: {
  //       type: "object",
  //       properties: {
  //         success: { type: "boolean", example: false },
  //         message: { type: "string", example: "Request failed" },
  //         error: {
  //           type: "object",
  //           properties: {
  //             code: { type: "string", example: "UNPROCESSABLE_ENTITY" },
  //             message: { type: "string", example: "Invalid status transition" },
  //             timestamp: {
  //               type: "string",
  //               format: "date-time",
  //               example: "2024-01-15T10:30:00Z",
  //             },
  //             correlation_id: {
  //               type: "string",
  //               example: "req-123e4567-e89b-12d3-a456-426614174000",
  //             },
  //             service: { type: "string", example: "elevot" },
  //           },
  //         },
  //       },
  //     },
  //     ErrorTooManyRequests: {
  //       type: "object",
  //       properties: {
  //         base: {
  //           type: "object",
  //           properties: {
  //             success: { type: "boolean", example: false },
  //             message: {
  //               type: "string",
  //               example: "Too many requests. Please try again later.",
  //             },
  //             code: { type: "string", example: "TOO_MANY_REQUESTS" },
  //             timestamp: {
  //               type: "string",
  //               format: "date-time",
  //               example: "2025-09-08T11:30:00.789Z",
  //             },
  //             correlation_id: {
  //               type: "string",
  //               example: "95849c9d-aa06-47c4-90e9-cf5f38b86330",
  //             },
  //             meta: {
  //               type: "object",
  //               properties: {
  //                 service_name: { type: "string", example: "elevot" },
  //                 service_version: { type: "string", example: "1.0.0" },
  //                 request_id: { type: "string", example: "req-12350" },
  //                 processing_time_ms: { type: "string", example: "5" },
  //               },
  //             },
  //           },
  //         },
  //       },
  //     },
  //     ErrorInternalServerError: {
  //       type: "object",
  //       properties: {
  //         base: {
  //           type: "object",
  //           properties: {
  //             success: { type: "boolean", example: false },
  //             message: {
  //               type: "string",
  //               example: "An internal server error occurred",
  //             },
  //             code: { type: "string", example: "INTERNAL" },
  //             timestamp: {
  //               type: "string",
  //               format: "date-time",
  //               example: "2025-09-08T11:30:00.789Z",
  //             },
  //             correlation_id: {
  //               type: "string",
  //               example: "95849c9d-aa06-47c4-90e9-cf5f38b86330",
  //             },
  //             meta: {
  //               type: "object",
  //               properties: {
  //                 service_name: { type: "string", example: "elevot" },
  //                 service_version: { type: "string", example: "1.0.0" },
  //                 request_id: { type: "string", example: "req-12349" },
  //                 processing_time_ms: { type: "string", example: "234" },
  //               },
  //             },
  //           },
  //         },
  //       },
  //     },
  //     ErrorServiceUnavailable: {
  //       type: "object",
  //       properties: {
  //         success: { type: "boolean", example: false },
  //         message: { type: "string", example: "Request failed" },
  //         error: {
  //           type: "object",
  //           properties: {
  //             code: { type: "string", example: "SERVICE_UNAVAILABLE" },
  //             message: {
  //               type: "string",
  //               example: "Service is temporarily unavailable",
  //             },
  //             timestamp: {
  //               type: "string",
  //               format: "date-time",
  //               example: "2024-01-15T10:30:00Z",
  //             },
  //             correlation_id: {
  //               type: "string",
  //               example: "req-123e4567-e89b-12d3-a456-426614174000",
  //             },
  //             service: { type: "string", example: "elevot" },
  //           },
  //         },
  //       },
  //     },
  //   };

    return config;
  }

  /**
   * Check if Swagger should be enabled
   */
  isSwaggerEnabled(): boolean {
    const swaggerConfig = this.configService.get("swagger")!;
    const appConfig = this.configService.get("app")!;

    // Disable in production by default for security
    if (appConfig.node_env === "production") {
      return swaggerConfig.enabled;
    }

    return swaggerConfig.enabled;
  }

  /**
   * Get Swagger URL
   */
  getSwaggerUrl(): string {
    const swaggerConfig = this.configService.get("swagger")!;
    const appConfig = this.configService.get("app")!;
    return `http://localhost:${appConfig.port}/${swaggerConfig.path}`;
  }

  /**
   * Generate OpenAPI JSON
   */
  generateOpenApiJson(app: INestApplication): OpenAPIObject {
    const config = this.getSwaggerConfig();
    return SwaggerModule.createDocument(app, config);
  }

  /**
   * Export OpenAPI specification to file
   */
  exportOpenApiSpec(app: INestApplication, filePath: string): void {
    try {
      const document = this.generateOpenApiJson(app);
      fs.writeFileSync(filePath, JSON.stringify(document, null, 2));
      this.logger.log(`OpenAPI specification exported to: ${filePath}`);
    } catch (error) {
      this.logger.error("Failed to export OpenAPI specification:", error);
    }
  }
}

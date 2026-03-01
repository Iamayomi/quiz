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
  ) { }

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
      this.addGlobalErrorResponses(document);

      const swaggerConfig = this.configService.get("swagger")!;
      // const appConfig = this.configService.get("app")!;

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

All endpoints follow a consistent response structure. Success responses include \`statusCode\`, \`message\`, \`data\`, \`timestamp\`, and \`path\`.

### Success Response
Each endpoint documents its specific success response. The response structure is shown in the endpoint's "Responses" section.

### Error Responses

All endpoints may return the following error responses. Error schemas are defined once and apply to all endpoints.
The error response format is:
\`\`\`json
{
  "statusCode": 403,
  "timestamp": "2026-02-09T15:16:33.740Z",
  "path": "/api/v1/example",
  "message": "Forbidden",
  "code": "PERMISSION_DENIED",
  "requestId": "req-1739559393740-3c2k1bq7u"
}
\`\`\`

#### 400 Bad Request
Returned when the request contains invalid data or fails validation.
- **Code**: \`BAD_REQUEST\` or \`INVALID_ARGUMENT\`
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
- **Code**: \`ALREADY_EXISTS\` or \`CONFLICT\`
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
      .setContact(
        "ELEVOT Development Team",
        "https://elevot.com",
        "dev@elevot.com"
      )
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
          description: "API Key for authentication and admin operations",
        },
        "API-Key"
      )
      .build();

    // Add global error response schemas
    config.components = config.components || {};
    const errorSchema = (
      statusCode: number,
      message: string,
      code: string
    ) => ({
      allOf: [
        {
          type: "object",
          properties: {
            statusCode: { type: "number", example: statusCode },
            timestamp: {
              type: "string",
              format: "date-time",
              example: "2026-02-09T15:16:33.740Z",
            },
            path: { type: "string", example: "/api/v1/example" },
            message: {
              oneOf: [
                { type: "string" },
                { type: "array", items: { type: "string" } },
              ],
              example: message,
            },
            code: { type: "string", example: code },
            requestId: {
              type: "string",
              example: "req-1739559393740-3c2k1bq7u",
            },
          },
          required: ["statusCode", "timestamp", "path", "message", "code"],
        },
        {
          oneOf: [
            {
              type: "object",
              properties: {
                validationErrors: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      field: { type: "string", example: "field_name" },
                      description: {
                        type: "string",
                        example: "field_name must be provided",
                      },
                    },
                    required: ["field", "description"],
                  },
                },
              },
            },
            {
              type: "object",
              properties: {
                data: {
                  type: "object",
                  additionalProperties: true,
                  example: { validation_errors: [] },
                },
              },
            },
            {
              type: "object",
            },
          ],
        },
      ],
    });

    config.components.schemas = {
      ...config.components.schemas,
      ErrorBadRequest: errorSchema(400, "Validation failed", "BAD_REQUEST"),
      ErrorUnauthorized: errorSchema(401, "Unauthorized", "UNAUTHENTICATED"),
      ErrorForbidden: errorSchema(403, "Forbidden", "PERMISSION_DENIED"),
      ErrorNotFound: errorSchema(404, "Resource not found", "NOT_FOUND"),
      ErrorConflict: errorSchema(409, "Conflict", "ALREADY_EXISTS"),
      ErrorUnprocessableEntity: errorSchema(
        422,
        "Unprocessable Entity",
        "UNPROCESSABLE_ENTITY"
      ),
      ErrorTooManyRequests: errorSchema(
        429,
        "Too Many Requests",
        "TOO_MANY_REQUESTS"
      ),
      ErrorInternalServerError: errorSchema(
        500,
        "Internal server error",
        "INTERNAL"
      ),
      ErrorServiceUnavailable: errorSchema(
        503,
        "Service unavailable",
        "SERVICE_UNAVAILABLE"
      ),
    };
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
    const document = SwaggerModule.createDocument(app, config);
    this.addGlobalErrorResponses(document);
    return document;
  }

  private addGlobalErrorResponses(document: OpenAPIObject): void {
    const errorResponses: Record<string, string> = {
      "400": "#/components/schemas/ErrorBadRequest",
      "401": "#/components/schemas/ErrorUnauthorized",
      "403": "#/components/schemas/ErrorForbidden",
      "404": "#/components/schemas/ErrorNotFound",
      "409": "#/components/schemas/ErrorConflict",
      "422": "#/components/schemas/ErrorUnprocessableEntity",
      "429": "#/components/schemas/ErrorTooManyRequests",
      "500": "#/components/schemas/ErrorInternalServerError",
      "503": "#/components/schemas/ErrorServiceUnavailable",
    };

    Object.values(document.paths || {}).forEach(pathItem => {
      Object.values(pathItem || {}).forEach(operation => {
        if (!operation || typeof operation !== "object") return;
        const responses = (operation as any).responses || {};
        (operation as any).responses = responses;

        Object.entries(errorResponses).forEach(([status, ref]) => {
          if (responses[status]) return;
          responses[status] = {
            description: "Error response",
            content: {
              "application/json": {
                schema: { $ref: ref },
              },
            },
          };
        });
      });
    });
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

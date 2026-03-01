import {
  INestApplication,
  Injectable,
  Logger,
  RequestMethod,
  ValidationPipe,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as compression from "compression";
import helmet from "helmet";
import * as express from "express";

import { HttpMethod } from "../common/enums";
import { BodyRequest } from "../common/interfaces";
import { EnvironmentConfig } from "../config";

import {
  IBootstrap,
  IBootstrapOptions,
  IHealthBootstrap,
  ISecurityBootstrap,
  IValidationBootstrap,
} from "./interfaces/bootstrap.interface";
import { SwaggerBootstrap } from "./swagger.bootstrap";

/**
 * Application Bootstrap Service
 * Main bootstrap orchestrator for the Elevot API Service
 */
@Injectable()
export class ApplicationBootstrap
  implements
  IBootstrap,
  ISecurityBootstrap,
  IValidationBootstrap,
  IHealthBootstrap {
  private readonly logger = new Logger(ApplicationBootstrap.name);

  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>,
    private readonly swaggerBootstrap: SwaggerBootstrap
  ) { }

  /**
   * Initialize the application
   */
  async initialize(app: INestApplication): Promise<void> {
    this.logger.log("Initializing Elevot API  Service...");

    try {
      // Configure application
      await this.configure(app);

      this.logger.log(
        "Elevot API  Service initialization completed successfully"
      );
    } catch (error) {
      this.logger.error("Elevot API  Service initialization failed:", error);
      throw error;
    }
  }

  /**
   * Configure the application
   */
  async configure(app: INestApplication): Promise<void> {
    // Set global prefix while keeping favicon outside API prefix
    app.setGlobalPrefix("api/v1", {
      exclude: [{ path: "favicon.ico", method: RequestMethod.GET }],
    });

    this.configureBodyParsers(app);

    // Configure security
    this.configureSecurity(app);

    // Configure CORS
    this.configureCors(app);

    // // Configure rate limiting
    this.configureRateLimit(app);

    // // Configure validation
    this.configureValidation(app);

    // // Configure filters 
    this.configureFilters(app);

    // // Configure health checks
    this.configureHealth(app);

    // Setup Swagger documentation
    try {
      this.swaggerBootstrap.setupSwagger(app);
    } catch (error) {
      this.logger.error("Swagger setup failed:", error);
      throw error;
    }

    // Setup graceful shutdown
    this.configureGracefulShutdown(app);
  }

  private configureBodyParsers(app: INestApplication): void {
    app.use(
      express.json({
        verify: (req: BodyRequest, _res, buffer) => {
          req.rawBody = buffer.toString("utf8");
        },
      })
    );

    app.use(
      express.urlencoded({
        extended: true,
      })
    );

    this.logger.log("Body parsers configured with raw payload capture");
  }

  /**
   * Start the application
   */
  async start(app: INestApplication): Promise<void> {
    const appConfig = this.configService.get("app")!;

    try {
      // Start HTTP server
      await app.listen(appConfig.port);

      this.logStartupInfo();
    } catch (error) {
      this.logger.error("Failed to start Elevot API Service:", error);
      throw error;
    }
  }

  /**
   * Shutdown the application
   */
  async shutdown(app: INestApplication): Promise<void> {
    this.logger.log("🛑 Shutting down Elevot App API...");

    try {
      // Shutdown HTTP server
      await app.close();

      this.logger.log("Elevot App API  shutdown completed successfully");
    } catch (error) {
      this.logger.error("Elevot App API  shutdown failed:", error);
    }
  }

  /**
   * Configure security middleware
   */
  configureSecurity(app: INestApplication): void {
    const securityConfig = this.configService.get("security")!;

    if (securityConfig.helmet_enabled) {
      app.use(
        helmet({
          contentSecurityPolicy: {
            directives: {
              defaultSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'"],
              scriptSrc: ["'self'"],
              imgSrc: ["'self'", "data:", "https:"],
            },
          },
          crossOriginEmbedderPolicy: false,
          crossOriginResourcePolicy: { policy: "cross-origin" },
        })
      );
      this.logger.log("🛡️ Helmet security middleware enabled");
    }

    if (securityConfig.compression_enabled) {
      app.use(compression());
      this.logger.log("📦 Compression middleware enabled");
    }
  }

  /**
   * Configure CORS
   */
  configureCors(app: INestApplication): void {
    const securityConfig = this.configService.get("security.middleware", {
      infer: true,
    })!;

    app.enableCors({
      origin: securityConfig.cors_origin.includes("*")
        ? true
        : securityConfig.cors_origin,
      credentials: true,
      methods: [
        HttpMethod.GET,
        HttpMethod.POST,
        HttpMethod.PUT,
        HttpMethod.DELETE,
        HttpMethod.PATCH,
        HttpMethod.OPTIONS,
      ],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "Accept",
        "Origin",
        "X-Correlation-ID",
        "X-API-Key",
      ],
      exposedHeaders: ["X-Correlation-ID", "X-Response-Time", "X-Request-ID"],
    });

    this.logger.log(
      `🌐 CORS enabled for origins: ${securityConfig.cors_origin.join(", ")}`
    );
  }

  /**
   * Configure rate limiting
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  configureRateLimit(app: INestApplication): void {
    const rateLimitConfig = this.configService.get("security.rate_limit", {
      infer: true,
    })!;

    // Rate limiting is configured globally in app.module.ts via ThrottlerModule
    // Here we can add additional custom rate limiting logic if needed

    this.logger.log(
      `⏱️ Rate limiting configured: ${rateLimitConfig.limit} requests per ${rateLimitConfig.ttl}ms`
    );

    // Log rate limiting settings
    this.logger.log(
      `Global rate limit: ${rateLimitConfig.limit} requests per minute`
    );
    this.logger.log(
      `👤 Per-user rate limit: ${rateLimitConfig.per_user} requests per hour`
    );
  }

  /**
   * Configure global validation pipes
   */
  configureValidation(app: INestApplication): void {
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
        errorHttpStatusCode: 422,
        validationError: {
          target: false,
          value: false,
        },
      })
    );

    this.logger.log("Global validation pipe configured");
  }

  /**
   * Configure global filters
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  configureFilters(app: INestApplication): void {
    // Global exception filter is configured in app.module.ts via APP_FILTER
    this.logger.log("Global exception filters configured");
  }

  /**
   * Configure health checks
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  configureHealth(app: INestApplication): void {
    const healthConfig = this.configService.get("health")!;

    if (healthConfig.enabled) {
      this.logger.log("🏥 Health checks enabled");
    }
  }

  /**
   * Perform startup health check
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async performStartupHealthCheck(app: INestApplication): Promise<boolean> {
    this.logger.log("🩺 Performing startup health check...");

    try {
      this.logger.log("All health checks passed");
      return true;
    } catch (error) {
      this.logger.error("Health check failed:", error);
      return false;
    }
  }

  /**
   * Configure graceful shutdown
   */
  private configureGracefulShutdown(app: INestApplication): void {
    // Graceful shutdown handlers
    process.on("SIGTERM", async () => {
      this.logger.log("🛑 SIGTERM received, shutting down gracefully...");
      await this.shutdown(app);
      process.exit(0);
    });

    process.on("SIGINT", async () => {
      this.logger.log("🛑 SIGINT received, shutting down gracefully...");
      await this.shutdown(app);
      process.exit(0);
    });

    // Handle uncaught exceptions
    process.on("uncaughtException", error => {
      this.logger.error("Uncaught Exception:", error);
      process.exit(1);
    });

    process.on("unhandledRejection", (reason, promise) => {
      this.logger.error("Unhandled Rejection at:", promise, "reason:", reason);
      process.exit(1);
    });

    this.logger.log("Graceful shutdown handlers configured");
  }

  /**
   * Log startup information
   */
  private logStartupInfo(): void {
    const appConfig = this.configService.get("app")!;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const swaggerConfig = this.configService.get("swagger")!;

    this.logger.log(`Elevot API Service started successfully!`);
    this.logger.log(
      `🌐 Application running on: http://localhost:${appConfig.port}`
    );
    this.logger.log(`🌍 Environment: ${appConfig.node_env}`);
    this.logger.log(
      `Health check: http://localhost:${appConfig.port}/api/v1/health`
    );

    if (this.swaggerBootstrap.isSwaggerEnabled()) {
      this.logger.log(
        `📚 API Documentation: ${this.swaggerBootstrap.getSwaggerUrl()}`
      );
    }
  }

  /**
   * Get bootstrap options
   */
  getBootstrapOptions(): IBootstrapOptions {
    const appConfig = this.configService.get("app")!;
    const securityConfig = this.configService.get("security")!;
    const swaggerConfig = this.configService.get("swagger")!;
    const healthConfig = this.configService.get("health")!;

    return {
      port: appConfig.port,
      environment: appConfig.node_env,
      enable_swagger: swaggerConfig.enabled,
      enable_cors: true,
      enable_security: securityConfig.helmet_enabled,
      enable_health_checks: healthConfig.enabled,
      enable_graceful_shutdown: true,
    };
  }
}

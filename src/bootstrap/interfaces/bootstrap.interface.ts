import { INestApplication } from "@nestjs/common";
import { OpenAPIObject } from "@nestjs/swagger";

/**
 * Bootstrap Interface
 * Defines the contract for bootstrap operations
 */
export interface IBootstrap {
  /**
   * Initialize the application
   */
  initialize(app: INestApplication): Promise<void>;

  /**
   * Configure the application
   */
  configure(app: INestApplication): Promise<void>;

  /**
   * Start the application
   */
  start(app: INestApplication): Promise<void>;

  /**
   * Shutdown the application
   */
  shutdown(app: INestApplication): Promise<void>;
}

/**
 * Swagger Bootstrap Interface
 */
export interface ISwaggerBootstrap {
  /**
   * Setup Swagger documentation
   */
  setupSwagger(app: INestApplication): void;

  /**
   * Get Swagger configuration (returns NestJS DocumentBuilder config)
   */
  getSwaggerConfig(): Omit<OpenAPIObject, "paths">;

  /**
   * Check if Swagger should be enabled
   */
  isSwaggerEnabled(): boolean;

  /**
   * Get Swagger URL
   */
  getSwaggerUrl(): string;

  /**
   * Generate OpenAPI JSON
   */
  generateOpenApiJson(app: INestApplication): OpenAPIObject;

  /**
   * Export OpenAPI specification to file
   */
  exportOpenApiSpec(app: INestApplication, filePath: string): void;
}

/**
 * Application Bootstrap Options
 */
export interface IBootstrapOptions {
  port: number;
  environment: string;
  enable_swagger: boolean;
  enable_cors: boolean;
  enable_security: boolean;
  enable_health_checks: boolean;
  enable_graceful_shutdown: boolean;
}

/**
 * OpenAPI Info Interface
 */
export interface IOpenApiInfo {
  title: string;
  description: string;
  version: string;
  contact?: IOpenApiContact;
  license?: IOpenApiLicense;
}

/**
 * OpenAPI Contact Interface
 */
export interface IOpenApiContact {
  name?: string;
  url?: string;
  email?: string;
}

/**
 * OpenAPI License Interface
 */
export interface IOpenApiLicense {
  name: string;
  url?: string;
}

/**
 * Security Bootstrap Interface
 */
export interface ISecurityBootstrap {
  /**
   * Configure security middleware
   */
  configureSecurity(app: INestApplication): void;

  /**
   * Configure CORS
   */
  configureCors(app: INestApplication): void;

  /**
   * Configure rate limiting
   */
  configureRateLimit(app: INestApplication): void;
}

/**
 * Validation Bootstrap Interface
 */
export interface IValidationBootstrap {
  /**
   * Configure global validation pipes
   */
  configureValidation(app: INestApplication): void;

  /**
   * Configure global filters
   */
  configureFilters(app: INestApplication): void;
}

/**
 * Health Bootstrap Interface
 */
export interface IHealthBootstrap {
  /**
   * Configure health checks
   */
  configureHealth(app: INestApplication): void;

  /**
   * Perform startup health check
   */
  performStartupHealthCheck(app: INestApplication): Promise<boolean>;
}

/**
 * Application Bootstrap Options
 */
export interface IBootstrapOptions {
  port: number;
  environment: string;
  enable_swagger: boolean;
  enable_cors: boolean;
  enable_security: boolean;
  enable_health_checks: boolean;
  enable_graceful_shutdown: boolean;
}

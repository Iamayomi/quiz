/**
 * Configuration Type Definitions
 * Centralized type definitions for Elevot API Service configuration
 */

/**
 * Application Configuration
 */
export interface AppConfig {
  port: number;
  node_env: string;
  app_name: string;
  app_version: string;
}

/**
 * JWT Configuration
 */
export interface JwtConfig {
  secret: string;
  expires_in: string;
  refresh_expires_in: string;
}

/**
 * Rate Limiting Configuration
 */
export interface RateLimitConfig {
  ttl: number;
  limit: number;
  per_user_limit: number;
}

/**
 * Security Configuration
 */
export interface SecurityConfig {
  cors_origin: string[];
  helmet_enabled: boolean;
  compression_enabled: boolean;
}

/**
 * Swagger Configuration
 */
export interface SwaggerConfig {
  enabled: boolean;
  title: string;
  description: string;
  version: string;
  path: string;
}

/**
 * Logging Configuration
 */
export interface LoggingConfig {
  level: string;
  format: string;
  file_enabled: boolean;
  file_path: string;
}

/**
 * Health Check Configuration
 */
export interface HealthConfig {
  enabled: boolean;
  timeout: number;
}

/**
 * Cache Configuration
 */
export interface CacheConfig {
  redis: RedisConfig;
  ttl: CacheTTLConfig;
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
  key_prefix: string;
  max_retries_per_request: number;
  retry_delay_on_failover: number;
  lazy_connect: boolean;
  keep_alive: number;
  connect_timeout: number;
  command_timeout: number;
  max_memory_policy: string;
}

export interface CacheTTLConfig {
  // Authentication caching
  validateToken: number; // 5 minutes - cache token validation results
  userProfile: number; // 10 minutes - cache user profile data
  userSession: number; // 15 minutes - cache user session data

  // Rate limiting
  rateLimitWindow: number; // 1 minute - rate limit tracking window
  rateLimitCounter: number; // 1 minute - individual request counters

  // Service health & discovery
  serviceHealth: number; // 30 seconds - cache service health status
  serviceDiscovery: number; // 5 minutes - cache service endpoints

  // Default fallback
  default: number; // 5 minutes - default TTL for general caching
}

/**
 * Performance Configuration
 */
export interface PerformanceConfig {
  request_timeout: number;
  max_request_size: string;
  compression_threshold: number;
}

/**
 * Development Configuration
 */
export interface DevelopmentConfig {
  debug_mode: boolean;
  pretty_print_logs: boolean;
  request_logging: boolean;
  response_logging: boolean;
}

/**
 * Monitoring Configuration (Future)
 */
export interface MonitoringConfig {
  metrics_enabled: boolean;
  prometheus_port?: number;
  jaeger_endpoint?: string;
}

/**
 * Complete Environment Configuration Interface
 */
export interface EnvironmentConfig {
  app: AppConfig;
  jwt: JwtConfig;
  rate_limit: RateLimitConfig;
  security: SecurityConfig;
  swagger: SwaggerConfig;
  logging: LoggingConfig;
  health: HealthConfig;
  performance: PerformanceConfig;
  development: DevelopmentConfig;
  cache: CacheConfig;
  monitoring?: MonitoringConfig;
}

/**
 * Configuration Validation Schema
 */
export interface ConfigValidationSchema {
  NODE_ENV: "development" | "staging" | "production" | "test";
  PORT: number;
  JWT_SECRET: string;
}


/**
 * Environment Variable Map
 */
export interface EnvironmentVariables {
  // Application
  PORT?: string;
  NODE_ENV?: string;
  APP_NAME?: string;
  APP_VERSION?: string;

  // JWT
  JWT_SECRET?: string;
  JWT_EXPIRES_IN?: string;
  JWT_REFRESH_EXPIRES_IN?: string;

  // Rate Limiting
  RATE_LIMIT_TTL?: string;
  RATE_LIMIT_LIMIT?: string;
  RATE_LIMIT_PER_USER?: string;

  // Security
  CORS_ORIGIN?: string;
  HELMET_ENABLED?: string;
  COMPRESSION_ENABLED?: string;

  // Swagger
  SWAGGER_ENABLED?: string;
  SWAGGER_TITLE?: string;
  SWAGGER_DESCRIPTION?: string;
  SWAGGER_VERSION?: string;
  SWAGGER_PATH?: string;

  // Logging
  LOG_LEVEL?: string;
  LOG_FORMAT?: string;
  LOG_FILE_ENABLED?: string;
  LOG_FILE_PATH?: string;

  // Health
  HEALTH_CHECK_ENABLED?: string;
  HEALTH_CHECK_TIMEOUT?: string;

  // Performance
  REQUEST_TIMEOUT?: string;
  MAX_REQUEST_SIZE?: string;
  COMPRESSION_THRESHOLD?: string;

  // Development
  DEBUG_MODE?: string;
  PRETTY_PRINT_LOGS?: string;
  REQUEST_LOGGING?: string;
  RESPONSE_LOGGING?: string;

  // Cache/Redis
  REDIS_HOST?: string;
  REDIS_PORT?: string;
  REDIS_PASSWORD?: string;
  REDIS_DB?: string;
  REDIS_KEY_PREFIX?: string;
  REDIS_MAX_RETRIES?: string;
  REDIS_RETRY_DELAY?: string;
  REDIS_CONNECT_TIMEOUT?: string;
  REDIS_COMMAND_TIMEOUT?: string;
  REDIS_MAX_MEMORY_POLICY?: string;

  // Cache TTL
  CACHE_TTL_VALIDATE_TOKEN?: string;
  CACHE_TTL_USER_PROFILE?: string;
  CACHE_TTL_USER_SESSION?: string;
  CACHE_TTL_RATE_LIMIT_WINDOW?: string;
  CACHE_TTL_RATE_LIMIT_COUNTER?: string;
  CACHE_TTL_SERVICE_HEALTH?: string;
  CACHE_TTL_SERVICE_DISCOVERY?: string;
  CACHE_TTL_DEFAULT?: string;

  // Monitoring
  METRICS_ENABLED?: string;
  PROMETHEUS_PORT?: string;
  JAEGER_ENDPOINT?: string;
}

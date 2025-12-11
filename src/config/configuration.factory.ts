import { AppConfig, CacheConfig, DevelopmentConfig, EnvironmentConfig, HealthConfig, JwtConfig, LoggingConfig, MonitoringConfig, PerformanceConfig, RateLimitConfig, SecurityConfig, SwaggerConfig } from "./config.types";


/**
 * Configuration Factory
 * Creates configuration object from environment variables with proper defaults
 */
export const configurationFactory = (): EnvironmentConfig => {
  // Helper to strip wrapping quotes from env values
  const stripQuotes = (value: string | undefined): string | undefined => {
    if (!value) return value;
    const trimmed = value.trim();
    // Remove one leading and one trailing quote/backtick if present
    return trimmed.replace(/^["'`]/, "").replace(/["'`]$/, "");
  };
  // Helper function to parse boolean
  const parseBoolean = (
    value: string | undefined,
    defaultValue: boolean = false
  ): boolean => {
    if (!value) return defaultValue;
    return value.toLowerCase() === "true";
  };

  // Helper function to parse number
  const parseNumber = (
    value: string | undefined,
    defaultValue: number
  ): number => {
    if (!value) return defaultValue;
    const unquoted = stripQuotes(value);
    if (!unquoted) return defaultValue;
    const parsed = parseInt(unquoted, 10);
    return isNaN(parsed) ? defaultValue : parsed;
  };

  // Helper function to parse array
  const parseArray = (
    value: string | undefined,
    defaultValue: string[] = []
  ): string[] => {
    if (!value) return defaultValue;
    return value
      .split(",")
      .map(item => stripQuotes(item)?.trim() || "")
      .filter(Boolean);
  };

  // Application Configuration
  const app: AppConfig = {
    port: parseNumber(process.env.PORT, 3000),
    node_env: process.env.NODE_ENV || "development",
    app_name: process.env.APP_NAME || "elevot-app",
    app_version: process.env.APP_VERSION || "1.0.0",
  };

  // JWT Configuration
  const jwt: JwtConfig = {
    secret: process.env.JWT_SECRET || "default-secret-change-in-production",
    expires_in: process.env.JWT_EXPIRES_IN || "24h",
    refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  };

  // Rate Limiting Configuration
  const rateLimit: RateLimitConfig = {
    ttl: parseNumber(process.env.RATE_LIMIT_TTL, 60000), // 1 minute
    limit: parseNumber(process.env.RATE_LIMIT_LIMIT, 100),
    per_user_limit: parseNumber(process.env.RATE_LIMIT_PER_USER, 1000),
  };

  // Security Configuration
  const security: SecurityConfig = {
    cors_origin: parseArray(process.env.CORS_ORIGIN, ["http://localhost:3001"]),
    helmet_enabled: parseBoolean(process.env.HELMET_ENABLED, true),
    compression_enabled: parseBoolean(process.env.COMPRESSION_ENABLED, true),
  };

  // Swagger Configuration
  const swagger: SwaggerConfig = {
    enabled: parseBoolean(process.env.SWAGGER_ENABLED, true),
    title: process.env.SWAGGER_TITLE || "Elevot API",
    description:
      process.env.SWAGGER_DESCRIPTION ||
      "Elevot API Documentation",
    version: process.env.SWAGGER_VERSION || "1.0.0",
    path: process.env.SWAGGER_PATH || "api-docs",
  };

  // Logging Configuration
  const logging: LoggingConfig = {
    level: process.env.LOG_LEVEL || "debug",
    format: process.env.LOG_FORMAT || "json",
    file_enabled: parseBoolean(process.env.LOG_FILE_ENABLED, false),
    file_path: process.env.LOG_FILE_PATH || "logs/elevot-app.log",
  };

  // Health Check Configuration
  const health: HealthConfig = {
    enabled: parseBoolean(process.env.HEALTH_CHECK_ENABLED, true),
    timeout: parseNumber(process.env.HEALTH_CHECK_TIMEOUT, 5000),
  };

  // Performance Configuration
  const performance: PerformanceConfig = {
    request_timeout: parseNumber(process.env.REQUEST_TIMEOUT, 30000),
    max_request_size: process.env.MAX_REQUEST_SIZE || "10mb",
    compression_threshold: parseNumber(process.env.COMPRESSION_THRESHOLD, 1024),
  };

  // Development Configuration
  const development: DevelopmentConfig = {
    debug_mode: parseBoolean(
      process.env.DEBUG_MODE,
      app.node_env === "development"
    ),
    pretty_print_logs: parseBoolean(
      process.env.PRETTY_PRINT_LOGS,
      app.node_env === "development"
    ),
    request_logging: parseBoolean(
      process.env.REQUEST_LOGGING,
      app.node_env === "development"
    ),
    response_logging: parseBoolean(process.env.RESPONSE_LOGGING, false),
  };

  // Cache Configuration
  const cache: CacheConfig = {
    redis: {
      host: process.env.REDIS_HOST || "localhost",
      port: parseNumber(process.env.REDIS_PORT, 6379),
      password: process.env.REDIS_PASSWORD,
      db: parseNumber(process.env.REDIS_DB, 0),
      key_prefix: process.env.REDIS_KEY_PREFIX || "elevot:app:",
      max_retries_per_request: parseNumber(process.env.REDIS_MAX_RETRIES, 3),
      retry_delay_on_failover: parseNumber(process.env.REDIS_RETRY_DELAY, 100),
      lazy_connect: parseBoolean(process.env.REDIS_LAZY_CONNECT, true),
      keep_alive: parseNumber(process.env.REDIS_KEEP_ALIVE, 30000),
      connect_timeout: parseNumber(process.env.REDIS_CONNECT_TIMEOUT, 10000),
      command_timeout: parseNumber(process.env.REDIS_COMMAND_TIMEOUT, 5000),
      max_memory_policy:
        (process.env.REDIS_MAX_MEMORY_POLICY as string) || "allkeys-lru",
    },
    ttl: {
      validateToken: parseNumber(process.env.CACHE_TTL_VALIDATE_TOKEN, 300), // 5 minutes
      userProfile: parseNumber(process.env.CACHE_TTL_USER_PROFILE, 600), // 10 minutes
      userSession: parseNumber(process.env.CACHE_TTL_USER_SESSION, 900), // 15 minutes
      rateLimitWindow: parseNumber(process.env.CACHE_TTL_RATE_LIMIT_WINDOW, 60), // 1 minute
      rateLimitCounter: parseNumber(
        process.env.CACHE_TTL_RATE_LIMIT_COUNTER,
        60
      ), // 1 minute
      serviceHealth: parseNumber(process.env.CACHE_TTL_SERVICE_HEALTH, 30), // 30 seconds
      serviceDiscovery: parseNumber(
        process.env.CACHE_TTL_SERVICE_DISCOVERY,
        300
      ), // 5 minutes
      default: parseNumber(process.env.CACHE_TTL_DEFAULT, 300), // 5 minutes
    },
  };

  // Monitoring Configuration (optional)
  const monitoring: MonitoringConfig | undefined = parseBoolean(
    process.env.METRICS_ENABLED
  )
    ? {
        metrics_enabled: true,
        prometheus_port: parseNumber(process.env.PROMETHEUS_PORT, 9090),
        jaeger_endpoint: process.env.JAEGER_ENDPOINT,
      }
    : undefined;

  return {
    app,
    jwt,
    rate_limit: rateLimit,
    security,
    swagger,
    logging,
    health,
    performance,
    development,
    cache,
    monitoring,
  };
};

/**
 * Validate Configuration
 * Validates required configuration values
 */
export const validateConfiguration = (config: EnvironmentConfig): void => {
  const errors: string[] = [];

  // Validate required app settings
  if (!config.app.port || config.app.port < 1 || config.app.port > 65535) {
    errors.push("Invalid PORT: must be a number between 1 and 65535");
  }

  if (
    !["development", "staging", "production", "test"].includes(
      config.app.node_env
    )
  ) {
    errors.push(
      "Invalid NODE_ENV: must be development, staging, production, or test"
    );
  }

  // Validate JWT settings
  if (
    !config.jwt.secret ||
    config.jwt.secret === "default-secret-change-in-production"
  ) {
    if (config.app.node_env === "production") {
      errors.push("JWT_SECRET must be set to a secure value in production");
    }
  }

  if (config.jwt.secret.length < 32) {
    errors.push("JWT_SECRET must be at least 32 characters long");
  }


  // Validate rate limiting
  if (config.rate_limit.ttl < 1000) {
    errors.push("RATE_LIMIT_TTL must be at least 1000ms (1 second)");
  }

  if (config.rate_limit.limit < 1) {
    errors.push("RATE_LIMIT_LIMIT must be at least 1");
  }

  // Validate health check timeout
  if (config.health.timeout < 1000) {
    errors.push("HEALTH_CHECK_TIMEOUT must be at least 1000ms (1 second)");
  }

  // Validate Cache/Redis configuration
  if (config.cache.redis.port < 1 || config.cache.redis.port > 65535) {
    errors.push("REDIS_PORT must be between 1 and 65535");
  }

  if (config.cache.redis.db < 0 || config.cache.redis.db > 15) {
    errors.push("REDIS_DB must be between 0 and 15");
  }

  if (config.cache.redis.connect_timeout < 1000) {
    errors.push("REDIS_CONNECT_TIMEOUT must be at least 1000ms");
  }

  if (config.cache.redis.command_timeout < 1000) {
    errors.push("REDIS_COMMAND_TIMEOUT must be at least 1000ms");
  }

  // Validate cache TTL values
  const ttlConfigs = config.cache.ttl;
  Object.entries(ttlConfigs).forEach(([key, value]) => {
    if (value < 1) {
      errors.push(`Cache TTL ${key} must be at least 1 second`);
    }
    if (value > 86400) {
      // 24 hours
      errors.push(
        `Cache TTL ${key} should not exceed 86400 seconds (24 hours)`
      );
    }
  });

  // Throw validation errors
  if (errors.length > 0) {
    throw new Error(`Configuration validation failed:\n${errors.join("\n")}`);
  }
};

/**
 * Get Configuration Summary
 * Returns a summary of the current configuration (safe for logging)
 */
export const getConfigurationSummary = (
  config: EnvironmentConfig
): Record<string, unknown> => ({
  app: {
    name: config.app.app_name,
    version: config.app.app_version,
    environment: config.app.node_env,
    port: config.app.port,
  },
  features: {
    swagger: config.swagger.enabled,
    healthChecks: config.health.enabled,
    compression: config.security.compression_enabled,
    helmet: config.security.helmet_enabled,
    cache: Boolean(config.cache),
    monitoring: Boolean(config.monitoring),
  },
  security: {
    corsOrigins: config.security.cors_origin.length,
    jwtExpiresIn: config.jwt.expires_in,
  },
  performance: {
    requestTimeout: config.performance.request_timeout,
    maxRequestSize: config.performance.max_request_size,
    rateLimitPerMinute: config.rate_limit.limit,
  },
});

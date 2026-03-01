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
 * Database Configuration
 */
export interface DatabaseConfig {
  uri: string;
  max_pool_size: number;
  min_pool_size: number;
  connect_timeout_ms: number;
  idle_timeout_ms: number;
}

/**
 * Security Configuration
 */
export interface SecurityConfig {
  middleware: {
    cors_origin: string[];
    helmet_enabled: boolean;
    compression_enabled: boolean;
  };
  bcrypt: {
    salt_rounds: number;
  };
  rate_limit: {
    ttl: number;
    limit: number;
    per_user: number;
  };
  session: {
    secret: string;
    max_age: number;
    secure: boolean;
    http_only: boolean;
  };
  lockout: {
    max_attempts: number;
    lockout_duration: number;
    reset_after: number;
  };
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
  redis: {
    uri: string;
    password?: string;
    db: number;
    connect_timeout: number;
    lazy_connect: boolean;
    max_retries_per_request: number;
    retry_delay_on_failover: number;
  };
  ttl: {
    session: number;
    otp: number;
    user_cache: number;
  };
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
 * Cloudinary Configuration
 */
export interface CloudinaryConfig {
  cloud_name: string;
  api_key: string;
  api_secret: string;
}

/**
 * Firebase Configuration
 */
export interface FirebaseConfig {
  project_id: string;
  private_key: string;
  client_email: string;
}

/**
 * Payaza Configuration
 */
export interface PayazaConfig {
  base_url: string;
  authorization: string;
  secret_key: string;
  signature_header: string;
}

/**
 * Mailtrap Configuration Api and (SMTP)
 */
export interface MailtrapConfig {
  base_url: string;
  api_token?: string;

  mail_host: string;
  mail_port: number;
  mail_user: string;
  mail_pass: string;
  from_email: string;
  from_name?: string;
}

/**
 * Gemini Configuration
 */
export interface GeminiConfig {
  api_key: string;
  base_url: string;
  model: string;
}

/**
 * OTP Configuration
 */
export interface OtpConfig {
  length: number;
  expires_in: number;
  max_attempts: number;
  cooldown_period: number;
  algorithms: {
    email: string;
    sms: string;
  };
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
 * Seeding Configuration
 */
export interface SeedingConfig {
  auto_seed: boolean;
  force_reseed: boolean;
}

/**
 * Complete Environment Configuration Interface
 */
export interface EnvironmentConfig {
  app: AppConfig;
  jwt: JwtConfig;
  otp: OtpConfig;
  cloudinary: CloudinaryConfig;
  firebase: FirebaseConfig;
  payaza: PayazaConfig;
  mailtrap: MailtrapConfig;
  gemini: GeminiConfig;
  database: DatabaseConfig;
  security: SecurityConfig;
  swagger: SwaggerConfig;
  logging: LoggingConfig;
  health: HealthConfig;
  performance: PerformanceConfig;
  development: DevelopmentConfig;
  cache: CacheConfig;
  monitoring?: MonitoringConfig;
  seeding: SeedingConfig;
}

/**
 * Configuration Validation Schema
 */
export interface ConfigValidationSchema {
  NODE_ENV: "development" | "staging" | "production" | "test";
  PORT: number;
  JWT_SECRET: string;
}

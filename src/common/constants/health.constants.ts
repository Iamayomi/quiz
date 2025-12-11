/**
 * Health Check Constants
 */

export const HEALTH_CONSTANTS = {
  APP_NAME: "elevot-api",
  HEALTH_CHECK_TIMEOUT: 5000, // 5 seconds
  DEFAULT_VERSION: "1.0.0",
  DEFAULT_ENVIRONMENT: "development",
} as const;

export const HEALTH_MESSAGES = {
  SERVICE_HEALTHY: "Service is healthy",
  SERVICE_ALIVE: "Service is alive",
  SERVICE_READY: "Service is ready",
  SERVICE_NOT_READY: "Service is not ready",
  SERVICE_HAS_ISSUES: "Service has issues",
  INFO_RETRIEVED: "Service information retrieved",
} as const;

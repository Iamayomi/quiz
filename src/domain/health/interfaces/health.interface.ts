export type HealthCheckStatus = "healthy" | "warning" | "unhealthy";
export type ServiceStatus = "SERVING" | "NOT_SERVING";

export interface HealthCheckResult {
  status: HealthCheckStatus;
  details: Record<string, unknown>;
}

export interface HealthStatus {
  status: ServiceStatus;
  message: string;
  timestamp: string;
  app_name: string;
  version: string;
  environment: string;
  uptimeSec: number;
  checks: {
    database: HealthCheckResult;
    memory: HealthCheckResult;
  };
}

export interface HealthWatchStatus {
  status: ServiceStatus;
  message: string;
  timestamp: string;
  app_name: string;
  version: string;
  environment: string;
  uptimeSec: number;
}

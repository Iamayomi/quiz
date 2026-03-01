import { Injectable, Logger, Scope } from "@nestjs/common";

export enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
  FATAL = "FATAL",
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: string;
  userId?: number | string;
  requestId?: string;
  ip?: string;
  method?: string;
  url?: string;
  statusCode?: number;
  durationMs?: number;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  [key: string]: any; // for custom fields
}

@Injectable({ scope: Scope.TRANSIENT })
export class StructuredLogger {
  private readonly logger = new Logger();
  private context: string = "App";
  private metadata: Partial<LogEntry> = {};

  constructor(context?: string) {
    if (context) this.context = context;
  }

  // ────── Context & Metadata ──────
  setContext(context: string): this {
    this.context = context;
    return this;
  }

  setUser(userId: number | string): this {
    this.metadata.userId = userId;
    return this;
  }

  setRequest(req: any): this {
    if (!req) return this;

    this.metadata.requestId = req.id || req.headers["x-request-id"];
    this.metadata.ip = req.ip || req.connection?.remoteAddress;
    this.metadata.method = req.method;
    this.metadata.url = req.originalUrl || req.url;
    this.metadata.userAgent = req.headers["user-agent"];

    if (req.user?.id) this.metadata.userId = req.user.id;

    return this;
  }

  set(key: string, value: any): this {
    this.metadata[key] = value;
    return this;
  }

  // ────── Core Logging ──────
  private log(
    level: LogLevel,
    message: string,
    error?: Error,
    extra?: Record<string, any>
  ) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context: this.context,
      ...this.metadata,
      ...(extra || {}),
    };

    if (error) {
      entry.error = {
        name: error.name,
        message: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      };
    }

    const logMessage = JSON.stringify(entry);

    switch (level) {
      case LogLevel.DEBUG:
        this.logger.debug(logMessage, this.context);
        break;
      case LogLevel.INFO:
        this.logger.log(logMessage, this.context);
        break;
      case LogLevel.WARN:
        this.logger.warn(logMessage, this.context);
        break;
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        this.logger.error(logMessage, error?.stack, this.context);
        break;
    }

    // Clear one-time metadata
    this.metadata = {};
  }

  // ────── Public Methods ──────
  debug(message: string, extra?: Record<string, any>) {
    this.log(LogLevel.DEBUG, message, undefined, extra);
  }

  info(message: string, extra?: Record<string, any>) {
    this.log(LogLevel.INFO, message, undefined, extra);
  }

  warn(message: string, extra?: Record<string, any>) {
    this.log(LogLevel.WARN, message, undefined, extra);
  }

  error(message: string, error?: Error, extra?: Record<string, any>) {
    this.log(LogLevel.ERROR, message, error, extra);
  }

  fatal(message: string, error?: Error, extra?: Record<string, any>) {
    this.log(LogLevel.FATAL, message, error, extra);
  }

  // ────── HTTP Request Logging (most useful!) ──────
  http(message: string, req: any, statusCode: number, durationMs: number) {
    this.setRequest(req);
    this.log(LogLevel.INFO, message, undefined, {
      statusCode,
      durationMs,
      responseTime: `${durationMs}ms`,
    });
  }

  // ────── Performance ──────
  performance(
    operation: string,
    durationMs: number,
    meta?: Record<string, any>
  ) {
    this.info(`Perf: ${operation}`, {
      operation,
      durationMs,
      ...meta,
    });
  }
}

/**
 * Centralized logging and error monitoring utility
 *
 * Features:
 * - Structured logging with different levels
 * - Error tracking with context
 * - Performance monitoring
 * - Easy integration with external services (Sentry, etc.)
 *
 * Usage:
 * ```typescript
 * import { logger } from '@/lib/logger';
 *
 * logger.info('User logged in', { userId: '123' });
 * logger.error('Failed to fetch data', error, { context: 'API' });
 * ```
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogContext {
  [key: string]: any;
}

export interface ErrorContext extends LogContext {
  userId?: string;
  sessionId?: string;
  endpoint?: string;
  method?: string;
  statusCode?: number;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';
  private isProduction = process.env.NODE_ENV === 'production';

  /**
   * Format timestamp for logs
   */
  private getTimestamp(): string {
    return new Date().toISOString();
  }

  /**
   * Get log level emoji for better visibility
   */
  private getLevelEmoji(level: LogLevel): string {
    const emojis = {
      debug: '🔍',
      info: 'ℹ️',
      warn: '⚠️',
      error: '❌',
    };
    return emojis[level];
  }

  /**
   * Format log message with context
   */
  private formatMessage(
    level: LogLevel,
    message: string,
    context?: LogContext
  ): string {
    const timestamp = this.getTimestamp();
    const emoji = this.getLevelEmoji(level);
    const contextStr = context ? `\n  Context: ${JSON.stringify(context, null, 2)}` : '';

    return `${emoji} [${timestamp}] [${level.toUpperCase()}] ${message}${contextStr}`;
  }

  /**
   * Log debug message (only in development)
   */
  debug(message: string, context?: LogContext): void {
    if (this.isDevelopment) {
      console.debug(this.formatMessage('debug', message, context));
    }
  }

  /**
   * Log info message
   */
  info(message: string, context?: LogContext): void {
    console.info(this.formatMessage('info', message, context));
  }

  /**
   * Log warning message
   */
  warn(message: string, context?: LogContext): void {
    console.warn(this.formatMessage('warn', message, context));
  }

  /**
   * Log error message with optional Error object
   */
  error(message: string, error?: Error | unknown, context?: ErrorContext): void {
    const errorDetails = error instanceof Error ? {
      name: error.name,
      message: error.message,
      stack: this.isDevelopment ? error.stack : undefined,
    } : error;

    const fullContext = {
      ...context,
      error: errorDetails,
    };

    console.error(this.formatMessage('error', message, fullContext));

    // In production, send to external error monitoring service
    if (this.isProduction) {
      this.sendToErrorMonitoring(message, error, context);
    }
  }

  /**
   * Log API request
   */
  apiRequest(method: string, endpoint: string, context?: LogContext): void {
    this.info(`API Request: ${method} ${endpoint}`, context);
  }

  /**
   * Log API response
   */
  apiResponse(
    method: string,
    endpoint: string,
    statusCode: number,
    duration?: number,
    context?: LogContext
  ): void {
    const message = `API Response: ${method} ${endpoint} - ${statusCode}${
      duration ? ` (${duration}ms)` : ''
    }`;

    if (statusCode >= 500) {
      this.error(message, undefined, { method, endpoint, statusCode, ...context });
    } else if (statusCode >= 400) {
      this.warn(message, { method, endpoint, statusCode, ...context });
    } else {
      this.info(message, { method, endpoint, statusCode, duration, ...context });
    }
  }

  /**
   * Log performance metric
   */
  performance(operation: string, duration: number, context?: LogContext): void {
    const message = `Performance: ${operation} completed in ${duration}ms`;

    if (duration > 5000) {
      this.warn(message, context);
    } else if (duration > 1000) {
      this.info(message, context);
    } else {
      this.debug(message, context);
    }
  }

  /**
   * Send error to external monitoring service (e.g., Sentry)
   * This is a placeholder - implement based on your chosen service
   */
  private sendToErrorMonitoring(
    message: string,
    error?: Error | unknown,
    context?: ErrorContext
  ): void {
    // TODO: Integrate with Sentry or other error monitoring service
    // Example with Sentry:
    // Sentry.captureException(error, {
    //   tags: {
    //     endpoint: context?.endpoint,
    //     method: context?.method,
    //   },
    //   extra: context,
    // });

    // For now, just ensure errors are logged
    if (process.env.SENTRY_DSN) {
      console.warn('Error monitoring not yet integrated. Configure Sentry to enable.');
    }
  }

  /**
   * Create a scoped logger with persistent context
   */
  scope(scopeContext: LogContext): ScopedLogger {
    return new ScopedLogger(this, scopeContext);
  }
}

/**
 * Scoped logger that maintains context across multiple log calls
 */
class ScopedLogger {
  constructor(
    private logger: Logger,
    private scopeContext: LogContext
  ) {}

  debug(message: string, context?: LogContext): void {
    this.logger.debug(message, { ...this.scopeContext, ...context });
  }

  info(message: string, context?: LogContext): void {
    this.logger.info(message, { ...this.scopeContext, ...context });
  }

  warn(message: string, context?: LogContext): void {
    this.logger.warn(message, { ...this.scopeContext, ...context });
  }

  error(message: string, error?: Error | unknown, context?: ErrorContext): void {
    this.logger.error(message, error, { ...this.scopeContext, ...context });
  }
}

// Export singleton instance
export const logger = new Logger();

/**
 * Utility to measure execution time
 */
export async function measure<T>(
  operation: string,
  fn: () => Promise<T>,
  context?: LogContext
): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    const duration = Date.now() - start;
    logger.performance(operation, duration, context);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    logger.error(
      `${operation} failed after ${duration}ms`,
      error,
      context as ErrorContext
    );
    throw error;
  }
}

/**
 * Error handler middleware for API routes
 */
export function withErrorLogging<T extends (...args: any[]) => Promise<any>>(
  handler: T,
  context?: ErrorContext
): T {
  return (async (...args: any[]) => {
    try {
      return await handler(...args);
    } catch (error) {
      logger.error('API route error', error, context);
      throw error;
    }
  }) as T;
}

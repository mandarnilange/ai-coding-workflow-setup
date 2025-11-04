/**
 * Represents a single access log entry
 */
export interface AccessLogEntry {
  timestamp: string;
  method: string;
  url: string;
  statusCode: number;
  responseTime: number;
  ip: string;
  userAgent: string;
  requestBody: any;
  responseBody: any;
}

/**
 * Interface for access logger implementations
 */
export interface AccessLogger {
  log(entry: AccessLogEntry): void;
}

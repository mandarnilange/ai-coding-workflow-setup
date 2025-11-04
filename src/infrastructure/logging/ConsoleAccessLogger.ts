import { AccessLogger, AccessLogEntry } from "./types";

/**
 * Console-based access logger that outputs logs as JSON to stdout
 */
export class ConsoleAccessLogger implements AccessLogger {
  /**
   * Logs an access entry to console as JSON string
   * @param entry The access log entry to log
   */
  log(entry: AccessLogEntry): void {
    console.log(JSON.stringify(entry));
  }
}

import { AccessLogger, AccessLogEntry } from "./types";
import * as fs from "fs";
import * as path from "path";

/**
 * File-based access logger that appends logs as JSON lines to a file
 */
export class FileAccessLogger implements AccessLogger {
  private filePath: string;

  /**
   * Creates a new FileAccessLogger
   * @param filePath Path to the log file
   */
  constructor(filePath: string) {
    this.filePath = filePath;
  }

  /**
   * Logs an access entry to file as JSON line
   * @param entry The access log entry to log
   */
  log(entry: AccessLogEntry): void {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Append log entry as JSON line
      const logLine = JSON.stringify(entry) + "\n";
      fs.appendFileSync(this.filePath, logLine, "utf-8");
    } catch (error) {
      // Silently fail - don't crash the application if logging fails
      // In production, you might want to use a fallback logger or emit an event
    }
  }
}

/**
 * Access log configuration type
 */
export interface AccessLogConfigType {
  enabled: boolean;
  provider: "console" | "file";
  filePath: string;
  includeBody: boolean;
}

const DEFAULT_LOG_PATH = "./logs/access.log";

/**
 * Access log configuration parser
 * Reads and validates environment variables for access logging
 */
export class AccessLogConfig {
  /**
   * Creates configuration from environment variables
   */
  static fromEnv(): AccessLogConfigType {
    return {
      enabled: this.parseBoolean(process.env.ACCESS_LOG_ENABLED, true),
      provider: this.parseProvider(process.env.ACCESS_LOG_PROVIDER),
      filePath: this.parseFilePath(process.env.ACCESS_LOG_FILE_PATH),
      includeBody: this.parseBoolean(process.env.ACCESS_LOG_INCLUDE_BODY, true),
    };
  }

  /**
   * Parses a boolean environment variable
   * @param value The string value from environment
   * @param defaultValue Default value if parsing fails
   * @returns Parsed boolean value
   */
  private static parseBoolean(
    value: string | undefined,
    defaultValue: boolean
  ): boolean {
    if (!value) {
      return defaultValue;
    }

    const normalized = value.trim().toLowerCase();

    if (normalized === "true" || normalized === "1") {
      return true;
    }

    if (normalized === "false" || normalized === "0") {
      return false;
    }

    return defaultValue;
  }

  /**
   * Parses the provider environment variable
   * @param value The string value from environment
   * @returns Valid provider type or default
   */
  private static parseProvider(
    value: string | undefined
  ): "console" | "file" {
    if (!value) {
      return "console";
    }

    const normalized = value.trim().toLowerCase();

    if (normalized === "console" || normalized === "file") {
      return normalized;
    }

    return "console";
  }

  /**
   * Parses the file path environment variable
   * @param value The string value from environment
   * @returns File path or default
   */
  private static parseFilePath(value: string | undefined): string {
    if (!value || value.trim() === "") {
      return DEFAULT_LOG_PATH;
    }

    return value.trim();
  }
}

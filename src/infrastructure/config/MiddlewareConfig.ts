import { CorsConfig } from "../middleware/CorsMiddleware";
import { SecurityHeadersConfig } from "../middleware/SecurityHeadersMiddleware";

export interface MiddlewareConfigType {
  cors: {
    origins: string[];
    credentials: boolean;
    maxAge: number;
    methods: string[];
    allowedHeaders: string[];
    exposedHeaders: string[];
  };
  host: string;
  securityHeaders: {
    environment: "development" | "production";
    strictTransportSecurity: boolean;
    contentSecurityPolicy?: string;
  };
}

export class MiddlewareConfig {
  static fromEnv(): MiddlewareConfigType {
    return {
      cors: {
        origins: this.parseCorsOrigins(process.env.CORS_ORIGINS),
        credentials: this.parseBoolean(process.env.CORS_CREDENTIALS, false),
        maxAge: this.parseNumber(process.env.CORS_MAX_AGE, 86400),
        methods: this.parseStringArray(process.env.CORS_METHODS, [
          "GET",
          "POST",
          "PUT",
          "DELETE",
          "PATCH",
          "OPTIONS",
        ]),
        allowedHeaders: this.parseStringArray(
          process.env.CORS_ALLOWED_HEADERS,
          ["Content-Type", "Authorization", "X-Requested-With"],
        ),
        exposedHeaders: this.parseStringArray(
          process.env.CORS_EXPOSED_HEADERS,
          [],
        ),
      },
      host: process.env.HOST || "localhost",
      securityHeaders: {
        environment: this.parseEnvironment(process.env.SECURITY_ENVIRONMENT),
        strictTransportSecurity: this.parseBoolean(
          process.env.STRICT_TRANSPORT_SECURITY,
          true,
        ),
        contentSecurityPolicy: process.env.CONTENT_SECURITY_POLICY,
      },
    };
  }

  private static parseCorsOrigins(value: string | undefined): string[] {
    if (!value || value.trim() === "") {
      return ["*"];
    }

    return value
      .split(",")
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);
  }

  private static parseBoolean(
    value: string | undefined,
    defaultValue: boolean,
  ): boolean {
    if (value === undefined) {
      return defaultValue;
    }
    return value === "true";
  }

  private static parseNumber(
    value: string | undefined,
    defaultValue: number,
  ): number {
    if (value === undefined) {
      return defaultValue;
    }

    const parsed = parseInt(value, 10);

    // Check if parsing was successful and number is non-negative
    if (isNaN(parsed) || parsed < 0) {
      return defaultValue;
    }

    return parsed;
  }

  private static parseEnvironment(
    value: string | undefined,
  ): "development" | "production" {
    if (value === "development" || value === "production") {
      return value;
    }
    // Default to production for safety
    return "production";
  }

  private static parseStringArray(
    value: string | undefined,
    defaultValue: string[],
  ): string[] {
    if (!value || value.trim() === "") {
      return defaultValue;
    }

    return value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
}

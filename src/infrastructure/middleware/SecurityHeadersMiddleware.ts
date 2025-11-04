import { Request, Response, NextFunction } from "express";

export interface SecurityHeadersConfig {
  environment?: "development" | "production";
  contentSecurityPolicy?: string;
  strictTransportSecurity?: boolean;
  customHeaders?: Record<string, string>;
}

const DEFAULT_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-XSS-Protection": "1; mode=block",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Content-Security-Policy": "default-src 'self'",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
};

export function createSecurityHeadersMiddleware(
  config?: SecurityHeadersConfig
) {
  const {
    environment = "production",
    contentSecurityPolicy,
    strictTransportSecurity = true,
    customHeaders = {},
  } = config || {};

  // Build headers object
  const headers: Record<string, string> = { ...DEFAULT_HEADERS };

  // Apply custom CSP if provided
  if (contentSecurityPolicy !== undefined) {
    headers["Content-Security-Policy"] = contentSecurityPolicy;
  }

  // Remove HSTS if disabled
  if (strictTransportSecurity === false) {
    delete headers["Strict-Transport-Security"];
  }

  // Merge custom headers (custom headers can override defaults)
  Object.assign(headers, customHeaders);

  return (req: Request, res: Response, next: NextFunction): void => {
    // Set each header only if not already set by the application
    Object.entries(headers).forEach(([headerName, headerValue]) => {
      const existingHeader = res.getHeader(headerName);
      if (!existingHeader) {
        res.setHeader(headerName, headerValue);
      }
    });

    next();
  };
}

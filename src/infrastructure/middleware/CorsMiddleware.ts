import { Request, Response, NextFunction } from "express";

export interface CorsConfig {
  origins?: string[];
  credentials?: boolean;
  methods?: string[];
  allowedHeaders?: string[];
  exposedHeaders?: string[];
  maxAge?: number;
}

const DEFAULT_METHODS = ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"];
const DEFAULT_ALLOWED_HEADERS = [
  "Content-Type",
  "Authorization",
  "X-Requested-With",
];
const ONE_DAY_IN_SECONDS = 86400;

export function createCorsMiddleware(config?: CorsConfig) {
  const {
    origins = ["*"],
    credentials = false,
    methods = DEFAULT_METHODS,
    allowedHeaders = DEFAULT_ALLOWED_HEADERS,
    exposedHeaders = [],
    maxAge = ONE_DAY_IN_SECONDS,
  } = config || {};

  return (req: Request, res: Response, next: NextFunction): void => {
    const requestOrigin = req.headers.origin;

    // Check if origin is allowed
    const isOriginAllowed = checkOriginAllowed(requestOrigin, origins);

    // Set CORS headers if origin is allowed
    if (isOriginAllowed) {
      // Allow all origins with * or specific origin
      if (origins.includes("*")) {
        res.setHeader("Access-Control-Allow-Origin", "*");
      } else if (requestOrigin) {
        res.setHeader("Access-Control-Allow-Origin", requestOrigin);
      }

      // Set credentials header if enabled
      if (credentials) {
        res.setHeader("Access-Control-Allow-Credentials", "true");
      }

      // Set exposed headers if provided
      if (exposedHeaders.length > 0) {
        res.setHeader(
          "Access-Control-Expose-Headers",
          exposedHeaders.join(",")
        );
      }
    }

    // Handle preflight OPTIONS requests
    if (req.method === "OPTIONS") {
      if (isOriginAllowed) {
        res.setHeader("Access-Control-Allow-Methods", methods.join(","));
        res.setHeader("Access-Control-Allow-Headers", allowedHeaders.join(","));
        res.setHeader("Access-Control-Max-Age", maxAge.toString());
      }
      res.status(204).end();
      return; // Don't call next() for preflight
    }

    // Continue to next middleware for non-preflight requests
    next();
  };
}

function checkOriginAllowed(
  requestOrigin: string | undefined,
  allowedOrigins: string[]
): boolean {
  // If no origins configured, don't allow any
  if (allowedOrigins.length === 0) {
    return false;
  }

  // Allow all origins if * is in the list
  if (allowedOrigins.includes("*")) {
    return true;
  }

  // Check if the specific origin is allowed
  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    return true;
  }

  return false;
}

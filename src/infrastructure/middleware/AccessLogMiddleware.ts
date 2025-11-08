import { Request, Response, NextFunction } from "express";
import { AccessLogger, AccessLogEntry } from "../logging/types";

interface AccessLogMiddlewareOptions {
  includeBody?: boolean;
}

/**
 * Creates access log middleware
 * @param logger The access logger implementation to use
 * @returns Express middleware function
 */
export function createAccessLogMiddleware(
  logger: AccessLogger,
  options: AccessLogMiddlewareOptions = {}
) {
  const includeBody = options.includeBody ?? true;
  return (req: Request, res: Response, next: NextFunction): void => {
    const startTime = Date.now();
    let responseBody: any = null;

    if (includeBody) {
      // Capture response body by intercepting res.json()
      const originalJson = res.json.bind(res);
      res.json = function (body: any): Response {
        responseBody = body;
        return originalJson(body);
      };

      // Capture response body by intercepting res.send()
      const originalSend = res.send.bind(res);
      res.send = function (body: any): Response {
        responseBody = body;
        return originalSend(body);
      };
    }

    // Log after response is finished
    res.on("finish", () => {
      if (req.url === "/health") {
        return;
      }
      const responseTime = Date.now() - startTime;

      const entry: AccessLogEntry = {
        timestamp: new Date().toISOString(),
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        responseTime,
        ip: req.ip || "",
        userAgent: (req.headers["user-agent"] as string) || "",
        requestBody:
          includeBody && req.body !== undefined ? req.body : null,
        responseBody: includeBody ? responseBody : null,
      };

      logger.log(entry);
    });

    next();
  };
}

import dotenv from "dotenv";
import express, { Express } from "express";
import { Container } from "./di/container";
import { createUserRoutes } from "./presentation/routes/userRoutes";
import { createCorsMiddleware } from "./infrastructure/middleware/CorsMiddleware";
import { createSecurityHeadersMiddleware } from "./infrastructure/middleware/SecurityHeadersMiddleware";
import { createAccessLogMiddleware } from "./infrastructure/middleware/AccessLogMiddleware";
import { MiddlewareConfig } from "./infrastructure/config/MiddlewareConfig";
import { AccessLogConfig } from "./infrastructure/config/AccessLogConfig";
import { ConsoleAccessLogger } from "./infrastructure/logging/ConsoleAccessLogger";
import { FileAccessLogger } from "./infrastructure/logging/FileAccessLogger";
import { AccessLogger } from "./infrastructure/logging/types";

// Load environment variables from .env file
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Load middleware configuration from environment
const middlewareConfig = MiddlewareConfig.fromEnv();
const HOST = middlewareConfig.host;

// Load access log configuration
const accessLogConfig = AccessLogConfig.fromEnv();

// Create access logger based on configuration
let accessLogger: AccessLogger;
if (accessLogConfig.provider === "file") {
  accessLogger = new FileAccessLogger(accessLogConfig.filePath);
} else {
  accessLogger = new ConsoleAccessLogger();
}

// Middleware (order matters: Access Log -> CORS -> Security Headers -> Body Parser)
if (accessLogConfig.enabled) {
  app.use(
    createAccessLogMiddleware(accessLogger, {
      includeBody: accessLogConfig.includeBody,
    })
  );
}
app.use(createCorsMiddleware(middlewareConfig.cors));
app.use(createSecurityHeadersMiddleware(middlewareConfig.securityHeaders));
app.use(express.json());

// Dependency injection
const container = Container.getInstance();

// Routes
app.use("/api", createUserRoutes(container.userController));

// Health check
app.get("/health", (req, res) => {
  // NOTE: The `fail` query parameter is for testing purposes only.
  if (req.query.fail === 'true') {
    res.status(503).json({ status: 'error', message: 'Service is unhealthy' });
    return;
  }

  const serverIp = req.socket.localAddress || "unknown";
  const timestamp = new Date().toISOString();
  res.status(200).json({ status: "ok", server: serverIp, timestamp });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
  console.log(`API endpoint: http://${HOST}:${PORT}/api/users`);
});

export default app;

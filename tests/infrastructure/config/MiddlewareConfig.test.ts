import { MiddlewareConfig } from "../../../src/infrastructure/config/MiddlewareConfig";

describe("MiddlewareConfig", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset environment before each test
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  describe("fromEnv()", () => {
    it("should create config from environment variables", () => {
      process.env.CORS_ORIGINS = "http://localhost:3000,https://example.com";
      process.env.CORS_CREDENTIALS = "true";
      process.env.CORS_MAX_AGE = "7200";
      process.env.CORS_METHODS = "GET,POST,PUT,DELETE";
      process.env.CORS_ALLOWED_HEADERS = "Content-Type,Authorization";
      process.env.CORS_EXPOSED_HEADERS = "X-Total-Count,X-Page-Number";
      process.env.HOST = "example.com";
      process.env.SECURITY_ENVIRONMENT = "production";
      process.env.STRICT_TRANSPORT_SECURITY = "true";
      process.env.CONTENT_SECURITY_POLICY =
        "default-src 'self'; script-src 'self'";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.origins).toEqual([
        "http://localhost:3000",
        "https://example.com",
      ]);
      expect(config.cors.credentials).toBe(true);
      expect(config.cors.maxAge).toBe(7200);
      expect(config.cors.methods).toEqual(["GET", "POST", "PUT", "DELETE"]);
      expect(config.cors.allowedHeaders).toEqual([
        "Content-Type",
        "Authorization",
      ]);
      expect(config.cors.exposedHeaders).toEqual([
        "X-Total-Count",
        "X-Page-Number",
      ]);
      expect(config.host).toBe("example.com");
      expect(config.securityHeaders.environment).toBe("production");
      expect(config.securityHeaders.strictTransportSecurity).toBe(true);
      expect(config.securityHeaders.contentSecurityPolicy).toBe(
        "default-src 'self'; script-src 'self'",
      );
    });

    it("should use default values when env variables not set", () => {
      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.origins).toEqual(["*"]);
      expect(config.cors.credentials).toBe(false);
      expect(config.cors.maxAge).toBe(86400);
      expect(config.cors.methods).toEqual([
        "GET",
        "POST",
        "PUT",
        "DELETE",
        "PATCH",
        "OPTIONS",
      ]);
      expect(config.cors.allowedHeaders).toEqual([
        "Content-Type",
        "Authorization",
        "X-Requested-With",
      ]);
      expect(config.cors.exposedHeaders).toEqual([]);
      expect(config.host).toBe("localhost");
      expect(config.securityHeaders.environment).toBe("production");
      expect(config.securityHeaders.strictTransportSecurity).toBe(true);
    });

    it("should parse CORS_ORIGINS as comma-separated list", () => {
      process.env.CORS_ORIGINS =
        "http://localhost:3000,http://localhost:3001,https://app.example.com";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.origins).toEqual([
        "http://localhost:3000",
        "http://localhost:3001",
        "https://app.example.com",
      ]);
    });

    it("should handle single origin in CORS_ORIGINS", () => {
      process.env.CORS_ORIGINS = "http://localhost:3000";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.origins).toEqual(["http://localhost:3000"]);
    });

    it("should handle wildcard origin", () => {
      process.env.CORS_ORIGINS = "*";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.origins).toEqual(["*"]);
    });

    it("should parse CORS_CREDENTIALS as boolean", () => {
      process.env.CORS_CREDENTIALS = "true";
      const config1 = MiddlewareConfig.fromEnv();
      expect(config1.cors.credentials).toBe(true);

      process.env.CORS_CREDENTIALS = "false";
      const config2 = MiddlewareConfig.fromEnv();
      expect(config2.cors.credentials).toBe(false);

      process.env.CORS_CREDENTIALS = "invalid";
      const config3 = MiddlewareConfig.fromEnv();
      expect(config3.cors.credentials).toBe(false);
    });

    it("should parse CORS_MAX_AGE as number", () => {
      process.env.CORS_MAX_AGE = "3600";
      const config1 = MiddlewareConfig.fromEnv();
      expect(config1.cors.maxAge).toBe(3600);

      process.env.CORS_MAX_AGE = "0";
      const config2 = MiddlewareConfig.fromEnv();
      expect(config2.cors.maxAge).toBe(0);

      process.env.CORS_MAX_AGE = "invalid";
      const config3 = MiddlewareConfig.fromEnv();
      expect(config3.cors.maxAge).toBe(86400); // Default
    });

    it("should parse STRICT_TRANSPORT_SECURITY as boolean", () => {
      process.env.STRICT_TRANSPORT_SECURITY = "true";
      const config1 = MiddlewareConfig.fromEnv();
      expect(config1.securityHeaders.strictTransportSecurity).toBe(true);

      process.env.STRICT_TRANSPORT_SECURITY = "false";
      const config2 = MiddlewareConfig.fromEnv();
      expect(config2.securityHeaders.strictTransportSecurity).toBe(false);
    });

    it("should validate SECURITY_ENVIRONMENT values", () => {
      process.env.SECURITY_ENVIRONMENT = "development";
      const config1 = MiddlewareConfig.fromEnv();
      expect(config1.securityHeaders.environment).toBe("development");

      process.env.SECURITY_ENVIRONMENT = "production";
      const config2 = MiddlewareConfig.fromEnv();
      expect(config2.securityHeaders.environment).toBe("production");

      process.env.SECURITY_ENVIRONMENT = "invalid";
      const config3 = MiddlewareConfig.fromEnv();
      expect(config3.securityHeaders.environment).toBe("production"); // Default to production for safety
    });

    it("should handle empty CORS_ORIGINS", () => {
      process.env.CORS_ORIGINS = "";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.origins).toEqual(["*"]); // Default
    });

    it("should trim whitespace from origin URLs", () => {
      process.env.CORS_ORIGINS =
        " http://localhost:3000 , https://example.com ";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.origins).toEqual([
        "http://localhost:3000",
        "https://example.com",
      ]);
    });

    it("should handle CONTENT_SECURITY_POLICY with special characters", () => {
      process.env.CONTENT_SECURITY_POLICY =
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' https://fonts.googleapis.com";

      const config = MiddlewareConfig.fromEnv();

      expect(config.securityHeaders.contentSecurityPolicy).toBe(
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' https://fonts.googleapis.com",
      );
    });

    it("should parse CORS_METHODS as comma-separated list", () => {
      process.env.CORS_METHODS = "GET,POST,PATCH";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.methods).toEqual(["GET", "POST", "PATCH"]);
    });

    it("should trim whitespace from CORS_METHODS", () => {
      process.env.CORS_METHODS = " GET , POST , DELETE ";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.methods).toEqual(["GET", "POST", "DELETE"]);
    });

    it("should handle single method in CORS_METHODS", () => {
      process.env.CORS_METHODS = "GET";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.methods).toEqual(["GET"]);
    });

    it("should parse CORS_ALLOWED_HEADERS as comma-separated list", () => {
      process.env.CORS_ALLOWED_HEADERS =
        "Content-Type,Authorization,X-Custom-Header";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.allowedHeaders).toEqual([
        "Content-Type",
        "Authorization",
        "X-Custom-Header",
      ]);
    });

    it("should trim whitespace from CORS_ALLOWED_HEADERS", () => {
      process.env.CORS_ALLOWED_HEADERS = " Content-Type , Authorization ";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.allowedHeaders).toEqual([
        "Content-Type",
        "Authorization",
      ]);
    });

    it("should parse CORS_EXPOSED_HEADERS as comma-separated list", () => {
      process.env.CORS_EXPOSED_HEADERS = "X-Total-Count,X-Page-Number";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.exposedHeaders).toEqual([
        "X-Total-Count",
        "X-Page-Number",
      ]);
    });

    it("should handle empty CORS_EXPOSED_HEADERS", () => {
      process.env.CORS_EXPOSED_HEADERS = "";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.exposedHeaders).toEqual([]);
    });

    it("should parse HOST environment variable", () => {
      process.env.HOST = "api.example.com";

      const config = MiddlewareConfig.fromEnv();

      expect(config.host).toBe("api.example.com");
    });

    it("should use default localhost when HOST not set", () => {
      delete process.env.HOST;

      const config = MiddlewareConfig.fromEnv();

      expect(config.host).toBe("localhost");
    });
  });

  describe("Validation", () => {
    it("should have valid structure", () => {
      const config = MiddlewareConfig.fromEnv();

      expect(config).toHaveProperty("cors");
      expect(config).toHaveProperty("host");
      expect(config).toHaveProperty("securityHeaders");
      expect(config.cors).toHaveProperty("origins");
      expect(config.cors).toHaveProperty("credentials");
      expect(config.cors).toHaveProperty("maxAge");
      expect(config.cors).toHaveProperty("methods");
      expect(config.cors).toHaveProperty("allowedHeaders");
      expect(config.cors).toHaveProperty("exposedHeaders");
      expect(config.securityHeaders).toHaveProperty("environment");
      expect(config.securityHeaders).toHaveProperty("strictTransportSecurity");
    });

    it("should return object with correct types", () => {
      const config = MiddlewareConfig.fromEnv();

      expect(Array.isArray(config.cors.origins)).toBe(true);
      expect(typeof config.cors.credentials).toBe("boolean");
      expect(typeof config.cors.maxAge).toBe("number");
      expect(Array.isArray(config.cors.methods)).toBe(true);
      expect(Array.isArray(config.cors.allowedHeaders)).toBe(true);
      expect(Array.isArray(config.cors.exposedHeaders)).toBe(true);
      expect(typeof config.host).toBe("string");
      expect(typeof config.securityHeaders.environment).toBe("string");
      expect(typeof config.securityHeaders.strictTransportSecurity).toBe(
        "boolean",
      );
    });
  });

  describe("Edge Cases", () => {
    it("should handle undefined environment variables", () => {
      delete process.env.CORS_ORIGINS;
      delete process.env.CORS_CREDENTIALS;
      delete process.env.CORS_MAX_AGE;
      delete process.env.CORS_METHODS;
      delete process.env.CORS_ALLOWED_HEADERS;
      delete process.env.CORS_EXPOSED_HEADERS;
      delete process.env.HOST;
      delete process.env.SECURITY_ENVIRONMENT;
      delete process.env.STRICT_TRANSPORT_SECURITY;
      delete process.env.CONTENT_SECURITY_POLICY;

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.origins).toEqual(["*"]);
      expect(config.cors.credentials).toBe(false);
      expect(config.cors.maxAge).toBe(86400);
      expect(config.cors.methods).toEqual([
        "GET",
        "POST",
        "PUT",
        "DELETE",
        "PATCH",
        "OPTIONS",
      ]);
      expect(config.cors.allowedHeaders).toEqual([
        "Content-Type",
        "Authorization",
        "X-Requested-With",
      ]);
      expect(config.cors.exposedHeaders).toEqual([]);
      expect(config.host).toBe("localhost");
      expect(config.securityHeaders.environment).toBe("production");
      expect(config.securityHeaders.strictTransportSecurity).toBe(true);
    });

    it("should handle very large CORS_MAX_AGE", () => {
      process.env.CORS_MAX_AGE = "999999999";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.maxAge).toBe(999999999);
    });

    it("should handle negative CORS_MAX_AGE by using default", () => {
      process.env.CORS_MAX_AGE = "-100";

      const config = MiddlewareConfig.fromEnv();

      // Negative is invalid, should use default
      expect(config.cors.maxAge).toBe(86400);
    });

    it("should filter out empty origins after splitting", () => {
      process.env.CORS_ORIGINS = "http://localhost:3000,,https://example.com,";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.origins).toEqual([
        "http://localhost:3000",
        "https://example.com",
      ]);
    });

    it("should filter out empty methods after splitting", () => {
      process.env.CORS_METHODS = "GET,,POST,,DELETE,";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.methods).toEqual(["GET", "POST", "DELETE"]);
    });

    it("should filter out empty headers after splitting", () => {
      process.env.CORS_ALLOWED_HEADERS = "Content-Type,,Authorization,";

      const config = MiddlewareConfig.fromEnv();

      expect(config.cors.allowedHeaders).toEqual([
        "Content-Type",
        "Authorization",
      ]);
    });
  });
});

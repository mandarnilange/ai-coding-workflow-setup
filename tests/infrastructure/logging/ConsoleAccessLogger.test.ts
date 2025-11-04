import { ConsoleAccessLogger } from "../../../src/infrastructure/logging/ConsoleAccessLogger";
import { AccessLogEntry } from "../../../src/infrastructure/logging/types";

describe("ConsoleAccessLogger", () => {
  let consoleLogSpy: jest.SpyInstance;
  let logger: ConsoleAccessLogger;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation();
    logger = new ConsoleAccessLogger();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  describe("Basic Functionality", () => {
    it("should be instantiable", () => {
      expect(logger).toBeInstanceOf(ConsoleAccessLogger);
    });

    it("should have a log method", () => {
      expect(typeof logger.log).toBe("function");
    });
  });

  describe("Log Entry Formatting", () => {
    it("should log entry as JSON string to console", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users",
        statusCode: 200,
        responseTime: 45,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: {},
        responseBody: { success: true },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(JSON.stringify(entry));
    });

    it("should log POST request with request body", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "POST",
        url: "/api/users",
        statusCode: 201,
        responseTime: 120,
        ip: "192.168.1.1",
        userAgent: "PostmanRuntime/7.29.0",
        requestBody: { name: "John Doe", email: "john@example.com" },
        responseBody: { success: true, data: { id: "123" } },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.method).toBe("POST");
      expect(loggedEntry.statusCode).toBe(201);
      expect(loggedEntry.requestBody).toEqual({
        name: "John Doe",
        email: "john@example.com",
      });
    });

    it("should handle empty request and response bodies", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/health",
        statusCode: 200,
        responseTime: 5,
        ip: "127.0.0.1",
        userAgent: "curl/7.64.1",
        requestBody: null,
        responseBody: { status: "ok" },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.requestBody).toBeNull();
    });

    it("should handle large response bodies", () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: `${i}`,
        name: `User ${i}`,
      }));

      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users",
        statusCode: 200,
        responseTime: 250,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: { data: largeData },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.responseBody.data).toHaveLength(100);
    });
  });

  describe("Error Handling", () => {
    it("should log 4xx client errors", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users/999",
        statusCode: 404,
        responseTime: 10,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: { success: false, error: "User not found" },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.statusCode).toBe(404);
    });

    it("should log 5xx server errors", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "POST",
        url: "/api/users",
        statusCode: 500,
        responseTime: 50,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: { name: "Test" },
        responseBody: { success: false, error: "Internal server error" },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.statusCode).toBe(500);
    });
  });

  describe("Different HTTP Methods", () => {
    it("should log DELETE requests", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "DELETE",
        url: "/api/users/123",
        statusCode: 204,
        responseTime: 30,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: null,
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.method).toBe("DELETE");
      expect(loggedEntry.statusCode).toBe(204);
    });

    it("should log PUT requests", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "PUT",
        url: "/api/users/123",
        statusCode: 200,
        responseTime: 80,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: { name: "Updated Name" },
        responseBody: { success: true },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.method).toBe("PUT");
    });
  });

  describe("Edge Cases", () => {
    it("should handle missing user agent", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users",
        statusCode: 200,
        responseTime: 45,
        ip: "127.0.0.1",
        userAgent: "",
        requestBody: null,
        responseBody: { data: [] },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    });

    it("should handle IPv6 addresses", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users",
        statusCode: 200,
        responseTime: 45,
        ip: "::1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: { data: [] },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.ip).toBe("::1");
    });

    it("should handle very fast response times (< 1ms)", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/health",
        statusCode: 200,
        responseTime: 0,
        ip: "127.0.0.1",
        userAgent: "HealthCheck/1.0",
        requestBody: null,
        responseBody: { status: "ok" },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.responseTime).toBe(0);
    });

    it("should handle very slow response times (> 1000ms)", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/slow-endpoint",
        statusCode: 200,
        responseTime: 5000,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: { data: "slow result" },
      };

      logger.log(entry);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const loggedString = consoleLogSpy.mock.calls[0][0];
      const loggedEntry = JSON.parse(loggedString);

      expect(loggedEntry.responseTime).toBe(5000);
    });
  });
});

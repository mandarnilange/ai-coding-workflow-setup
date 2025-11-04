import { FileAccessLogger } from "../../../src/infrastructure/logging/FileAccessLogger";
import { AccessLogEntry } from "../../../src/infrastructure/logging/types";
import * as fs from "fs";
import * as path from "path";

describe("FileAccessLogger", () => {
  const testLogFile = path.join(__dirname, "test-access.log");
  let logger: FileAccessLogger;

  beforeEach(() => {
    // Clean up test log file before each test
    if (fs.existsSync(testLogFile)) {
      fs.unlinkSync(testLogFile);
    }
  });

  afterEach(() => {
    // Clean up test log file after each test
    if (fs.existsSync(testLogFile)) {
      fs.unlinkSync(testLogFile);
    }
  });

  describe("Basic Functionality", () => {
    it("should be instantiable with a file path", () => {
      logger = new FileAccessLogger(testLogFile);
      expect(logger).toBeInstanceOf(FileAccessLogger);
    });

    it("should have a log method", () => {
      logger = new FileAccessLogger(testLogFile);
      expect(typeof logger.log).toBe("function");
    });
  });

  describe("File Writing", () => {
    it("should create log file if it does not exist", () => {
      logger = new FileAccessLogger(testLogFile);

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

      // File should now exist
      expect(fs.existsSync(testLogFile)).toBe(true);
    });

    it("should write log entry as JSON line to file", () => {
      logger = new FileAccessLogger(testLogFile);

      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users",
        statusCode: 200,
        responseTime: 45,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: { success: true },
      };

      logger.log(entry);

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const lines = fileContent.trim().split("\n");

      expect(lines).toHaveLength(1);

      const loggedEntry = JSON.parse(lines[0]);
      expect(loggedEntry).toEqual(entry);
    });

    it("should append multiple log entries to file", () => {
      logger = new FileAccessLogger(testLogFile);

      const entry1: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users",
        statusCode: 200,
        responseTime: 45,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: { data: [] },
      };

      const entry2: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:46.456Z",
        method: "POST",
        url: "/api/users",
        statusCode: 201,
        responseTime: 120,
        ip: "192.168.1.1",
        userAgent: "PostmanRuntime/7.29.0",
        requestBody: { name: "John Doe" },
        responseBody: { success: true },
      };

      logger.log(entry1);
      logger.log(entry2);

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const lines = fileContent.trim().split("\n");

      expect(lines).toHaveLength(2);
      expect(JSON.parse(lines[0])).toEqual(entry1);
      expect(JSON.parse(lines[1])).toEqual(entry2);
    });

    it("should create directory if it does not exist", () => {
      const nestedLogFile = path.join(__dirname, "logs", "nested", "access.log");

      // Ensure directory doesn't exist
      const logDir = path.dirname(nestedLogFile);
      if (fs.existsSync(logDir)) {
        fs.rmSync(logDir, { recursive: true });
      }

      logger = new FileAccessLogger(nestedLogFile);

      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users",
        statusCode: 200,
        responseTime: 45,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: { data: [] },
      };

      logger.log(entry);

      expect(fs.existsSync(nestedLogFile)).toBe(true);

      // Cleanup
      fs.rmSync(path.join(__dirname, "logs"), { recursive: true });
    });
  });

  describe("Different Log Entry Types", () => {
    beforeEach(() => {
      logger = new FileAccessLogger(testLogFile);
    });

    it("should log POST requests with request body", () => {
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

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const loggedEntry = JSON.parse(fileContent.trim());

      expect(loggedEntry.method).toBe("POST");
      expect(loggedEntry.requestBody).toEqual({
        name: "John Doe",
        email: "john@example.com",
      });
    });

    it("should log error responses (4xx)", () => {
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

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const loggedEntry = JSON.parse(fileContent.trim());

      expect(loggedEntry.statusCode).toBe(404);
      expect(loggedEntry.responseBody.error).toBe("User not found");
    });

    it("should log server errors (5xx)", () => {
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

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const loggedEntry = JSON.parse(fileContent.trim());

      expect(loggedEntry.statusCode).toBe(500);
    });

    it("should log DELETE requests with null bodies", () => {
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

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const loggedEntry = JSON.parse(fileContent.trim());

      expect(loggedEntry.method).toBe("DELETE");
      expect(loggedEntry.requestBody).toBeNull();
      expect(loggedEntry.responseBody).toBeNull();
    });
  });

  describe("Error Handling", () => {
    it("should not throw error if write fails", () => {
      // Use an invalid path that will cause write to fail
      const invalidPath = "/invalid/path/that/does/not/exist/access.log";
      logger = new FileAccessLogger(invalidPath);

      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users",
        statusCode: 200,
        responseTime: 45,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: { data: [] },
      };

      // Should not throw
      expect(() => logger.log(entry)).not.toThrow();
    });

    it("should handle very large log entries", () => {
      logger = new FileAccessLogger(testLogFile);

      const largeData = Array.from({ length: 1000 }, (_, i) => ({
        id: `${i}`,
        name: `User ${i}`,
        email: `user${i}@example.com`,
      }));

      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "GET",
        url: "/api/users",
        statusCode: 200,
        responseTime: 500,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: null,
        responseBody: { data: largeData },
      };

      logger.log(entry);

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const loggedEntry = JSON.parse(fileContent.trim());

      expect(loggedEntry.responseBody.data).toHaveLength(1000);
    });
  });

  describe("Edge Cases", () => {
    beforeEach(() => {
      logger = new FileAccessLogger(testLogFile);
    });

    it("should handle special characters in log data", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "POST",
        url: "/api/users",
        statusCode: 201,
        responseTime: 100,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: { name: "John \"The Rock\" O'Brien", email: "john@example.com" },
        responseBody: { success: true },
      };

      logger.log(entry);

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const loggedEntry = JSON.parse(fileContent.trim());

      expect(loggedEntry.requestBody.name).toBe("John \"The Rock\" O'Brien");
    });

    it("should handle Unicode characters", () => {
      const entry: AccessLogEntry = {
        timestamp: "2025-11-04T10:30:45.123Z",
        method: "POST",
        url: "/api/users",
        statusCode: 201,
        responseTime: 100,
        ip: "127.0.0.1",
        userAgent: "Mozilla/5.0",
        requestBody: { name: "田中太郎", email: "tanaka@example.com" },
        responseBody: { success: true },
      };

      logger.log(entry);

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const loggedEntry = JSON.parse(fileContent.trim());

      expect(loggedEntry.requestBody.name).toBe("田中太郎");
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

      const fileContent = fs.readFileSync(testLogFile, "utf-8");
      const loggedEntry = JSON.parse(fileContent.trim());

      expect(loggedEntry.ip).toBe("::1");
    });
  });
});

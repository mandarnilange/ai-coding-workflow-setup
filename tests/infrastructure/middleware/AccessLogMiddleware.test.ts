import { Request, Response, NextFunction } from "express";
import { createAccessLogMiddleware } from "../../../src/infrastructure/middleware/AccessLogMiddleware";
import { AccessLogger, AccessLogEntry } from "../../../src/infrastructure/logging/types";

describe("AccessLogMiddleware", () => {
  let mockLogger: jest.Mocked<AccessLogger>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let finishCallback: Function | null;

  beforeEach(() => {
    mockLogger = {
      log: jest.fn(),
    };

    finishCallback = null;

    mockRequest = {
      method: "GET",
      url: "/api/users",
      headers: {
        "user-agent": "Mozilla/5.0",
      },
      body: {},
    } as any;

    (mockRequest as any).ip = "127.0.0.1";

    mockResponse = {
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      statusCode: 200,
      on: jest.fn((event: string, callback: Function) => {
        if (event === "finish") {
          finishCallback = callback;
        }
      }),
    } as any;

    mockNext = jest.fn();
  });

  const triggerFinish = () => {
    if (finishCallback) {
      finishCallback();
    }
  };

  describe("Basic Functionality", () => {
    it("should return a middleware function", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      expect(typeof middleware).toBe("function");
      expect(middleware.length).toBe(3);
    });

    it("should call next()", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it("should register finish event listener", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      expect(mockResponse.on).toHaveBeenCalledWith("finish", expect.any(Function));
    });
  });

  describe("Logging", () => {
    it("should log GET request", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      mockRequest.method = "GET";
      mockRequest.url = "/api/users";

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      expect(mockLogger.log).toHaveBeenCalledTimes(1);
      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.method).toBe("GET");
      expect(entry.url).toBe("/api/users");
      expect(entry.statusCode).toBe(200);
    });

    it("should log POST request with body", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      mockRequest.method = "POST";
      mockRequest.body = { name: "John" };

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.method).toBe("POST");
      expect(entry.requestBody).toEqual({ name: "John" });
    });

    it("should capture response body from json()", () => {
      const middleware = createAccessLogMiddleware(mockLogger);

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      mockResponse.json!({ success: true });
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.responseBody).toEqual({ success: true });
    });

    it("should capture response body from send()", () => {
      const middleware = createAccessLogMiddleware(mockLogger);

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      mockResponse.send!("OK");
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.responseBody).toBe("OK");
    });

    it("should capture status code", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      mockResponse.statusCode = 404;

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.statusCode).toBe(404);
    });

    it("should track response time", () => {
      const middleware = createAccessLogMiddleware(mockLogger);

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.responseTime).toBeGreaterThanOrEqual(0);
      expect(typeof entry.responseTime).toBe("number");
    });

    it("should extract IP address", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      (mockRequest as any).ip = "192.168.1.1";

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.ip).toBe("192.168.1.1");
    });

    it("should extract user agent", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      mockRequest.headers = { "user-agent": "TestAgent/1.0" };

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.userAgent).toBe("TestAgent/1.0");
    });

    it("should handle missing user agent", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      mockRequest.headers = {};

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.userAgent).toBe("");
    });

    it("should handle undefined IP", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      (mockRequest as any).ip = undefined;

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.ip).toBe("");
    });

    it("should include ISO timestamp", () => {
      const middleware = createAccessLogMiddleware(mockLogger);

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.timestamp).toBeDefined();
      expect(new Date(entry.timestamp).toISOString()).toBe(entry.timestamp);
    });

    it("should handle undefined request body as null", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      mockRequest.body = undefined;

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.requestBody).toBeNull();
    });

    it("should log complete entry with all fields", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      mockRequest.method = "POST";
      mockRequest.url = "/api/users";
      (mockRequest as any).ip = "192.168.1.1";
      mockRequest.headers = { "user-agent": "TestClient/1.0" };
      mockRequest.body = { name: "Test" };
      mockResponse.statusCode = 201;

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      mockResponse.json!({ success: true, id: "123" });
      triggerFinish();

      expect(mockLogger.log).toHaveBeenCalledTimes(1);
      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];

      expect(entry.timestamp).toBeDefined();
      expect(entry.method).toBe("POST");
      expect(entry.url).toBe("/api/users");
      expect(entry.statusCode).toBe(201);
      expect(entry.responseTime).toBeGreaterThanOrEqual(0);
      expect(entry.ip).toBe("192.168.1.1");
      expect(entry.userAgent).toBe("TestClient/1.0");
      expect(entry.requestBody).toEqual({ name: "Test" });
      expect(entry.responseBody).toEqual({ success: true, id: "123" });
    });
  });

  describe("Body Logging Configuration", () => {
    it("should omit request and response bodies when includeBody is false", () => {
      const middleware = createAccessLogMiddleware(mockLogger, { includeBody: false });
      mockRequest.method = "POST";
      mockRequest.body = { secret: "value" };

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      mockResponse.json!({ ok: true });
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.requestBody).toBeNull();
      expect(entry.responseBody).toBeNull();
    });

    it("should include bodies when includeBody is true", () => {
      const middleware = createAccessLogMiddleware(mockLogger, { includeBody: true });
      mockRequest.body = { hello: "world" };

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      mockResponse.send!("ok");
      triggerFinish();

      const entry: AccessLogEntry = mockLogger.log.mock.calls[0][0];
      expect(entry.requestBody).toEqual({ hello: "world" });
      expect(entry.responseBody).toBe("ok");
    });
  });

  describe("Path Exclusion", () => {
    it("should not log requests to /health", () => {
      const middleware = createAccessLogMiddleware(mockLogger);
      mockRequest.url = "/health";

      middleware(mockRequest as Request, mockResponse as Response, mockNext);
      triggerFinish();

      expect(mockLogger.log).not.toHaveBeenCalled();
    });
  });
});

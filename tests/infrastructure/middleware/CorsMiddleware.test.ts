import { Request, Response, NextFunction } from "express";
import { createCorsMiddleware } from "../../../src/infrastructure/middleware/CorsMiddleware";

describe("CorsMiddleware", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let setHeaderSpy: jest.Mock;

  beforeEach(() => {
    setHeaderSpy = jest.fn();
    mockRequest = {
      headers: {},
      method: "GET",
    };
    mockResponse = {
      setHeader: setHeaderSpy,
      status: jest.fn().mockReturnThis(),
      end: jest.fn(),
    };
    mockNext = jest.fn();
  });

  describe("Basic Functionality", () => {
    it("should be a function that returns middleware", () => {
      const middleware = createCorsMiddleware();
      expect(typeof middleware).toBe("function");
      expect(middleware.length).toBe(3); // (req, res, next)
    });

    it("should call next() for non-preflight requests", () => {
      const middleware = createCorsMiddleware();
      mockRequest.method = "GET";

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledTimes(1);
    });
  });

  describe("CORS Headers", () => {
    it("should set Access-Control-Allow-Origin for allowed origin", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
      });
      mockRequest.headers = { origin: "http://localhost:3000" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Allow-Origin",
        "http://localhost:3000"
      );
    });

    it("should not set Access-Control-Allow-Origin for disallowed origin", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
      });
      mockRequest.headers = { origin: "http://evil.com" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      const allowOriginCalls = setHeaderSpy.mock.calls.filter(
        (call) => call[0] === "Access-Control-Allow-Origin"
      );
      expect(allowOriginCalls.length).toBe(0);
    });

    it("should allow all origins when origins includes *", () => {
      const middleware = createCorsMiddleware({
        origins: ["*"],
      });
      mockRequest.headers = { origin: "http://any-domain.com" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Allow-Origin",
        "*"
      );
    });

    it("should handle multiple allowed origins", () => {
      const middleware = createCorsMiddleware({
        origins: [
          "http://localhost:3000",
          "http://localhost:3001",
          "https://example.com",
        ],
      });
      mockRequest.headers = { origin: "http://localhost:3001" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Allow-Origin",
        "http://localhost:3001"
      );
    });

    it("should set Access-Control-Allow-Credentials when credentials is true", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
        credentials: true,
      });
      mockRequest.headers = { origin: "http://localhost:3000" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Allow-Credentials",
        "true"
      );
    });

    it("should not set Access-Control-Allow-Credentials when credentials is false", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
        credentials: false,
      });
      mockRequest.headers = { origin: "http://localhost:3000" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      const credentialsCalls = setHeaderSpy.mock.calls.filter(
        (call) => call[0] === "Access-Control-Allow-Credentials"
      );
      expect(credentialsCalls.length).toBe(0);
    });

    it("should set Access-Control-Expose-Headers when exposedHeaders provided", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
        exposedHeaders: ["X-Custom-Header", "X-Another-Header"],
      });
      mockRequest.headers = { origin: "http://localhost:3000" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Expose-Headers",
        "X-Custom-Header,X-Another-Header"
      );
    });
  });

  describe("Preflight OPTIONS Requests", () => {
    beforeEach(() => {
      mockRequest.method = "OPTIONS";
      mockRequest.headers = { origin: "http://localhost:3000" };
    });

    it("should handle preflight OPTIONS requests", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(204);
      expect(mockResponse.end).toHaveBeenCalled();
      expect(mockNext).not.toHaveBeenCalled(); // Should not call next for preflight
    });

    it("should set Access-Control-Allow-Methods for preflight", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
        methods: ["GET", "POST", "PUT", "DELETE"],
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Allow-Methods",
        "GET,POST,PUT,DELETE"
      );
    });

    it("should set Access-Control-Allow-Headers for preflight", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
        allowedHeaders: ["Content-Type", "Authorization"],
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Allow-Headers",
        "Content-Type,Authorization"
      );
    });

    it("should set Access-Control-Max-Age for preflight", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
        maxAge: 86400,
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Max-Age",
        "86400"
      );
    });

    it("should reject preflight for disallowed origins", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
      });
      mockRequest.headers = { origin: "http://evil.com" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(204);
      expect(mockResponse.end).toHaveBeenCalled();
      const allowOriginCalls = setHeaderSpy.mock.calls.filter(
        (call) => call[0] === "Access-Control-Allow-Origin"
      );
      expect(allowOriginCalls.length).toBe(0);
    });
  });

  describe("Default Configuration", () => {
    it("should use default configuration when no config provided", () => {
      const middleware = createCorsMiddleware();
      mockRequest.headers = { origin: "http://any-origin.com" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Default should allow all origins (*)
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Allow-Origin",
        "*"
      );
    });

    it("should use default methods when not specified", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
      });
      mockRequest.method = "OPTIONS";
      mockRequest.headers = { origin: "http://localhost:3000" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Default methods should be set
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Allow-Methods",
        expect.any(String)
      );
    });

    it("should use default allowed headers when not specified", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
      });
      mockRequest.method = "OPTIONS";
      mockRequest.headers = { origin: "http://localhost:3000" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Default headers should be set
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Access-Control-Allow-Headers",
        expect.any(String)
      );
    });
  });

  describe("Edge Cases", () => {
    it("should handle request without origin header", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
      });
      mockRequest.headers = {}; // No origin

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalled();
    });

    it("should handle empty origins array by not allowing any origin", () => {
      const middleware = createCorsMiddleware({
        origins: [],
      });
      mockRequest.headers = { origin: "http://localhost:3000" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      const allowOriginCalls = setHeaderSpy.mock.calls.filter(
        (call) => call[0] === "Access-Control-Allow-Origin"
      );
      expect(allowOriginCalls.length).toBe(0);
    });

    it("should be case-sensitive for origin matching", () => {
      const middleware = createCorsMiddleware({
        origins: ["http://localhost:3000"],
      });
      mockRequest.headers = { origin: "HTTP://LOCALHOST:3000" };

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Should not match due to case sensitivity
      const allowOriginCalls = setHeaderSpy.mock.calls.filter(
        (call) =>
          call[0] === "Access-Control-Allow-Origin" &&
          call[1] === "HTTP://LOCALHOST:3000"
      );
      expect(allowOriginCalls.length).toBe(0);
    });
  });
});

import { Request, Response, NextFunction } from "express";
import { createSecurityHeadersMiddleware } from "../../../src/infrastructure/middleware/SecurityHeadersMiddleware";

describe("SecurityHeadersMiddleware", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let setHeaderSpy: jest.Mock;
  let getHeaderSpy: jest.Mock;

  beforeEach(() => {
    setHeaderSpy = jest.fn();
    getHeaderSpy = jest.fn().mockReturnValue(undefined);
    mockRequest = {};
    mockResponse = {
      setHeader: setHeaderSpy,
      getHeader: getHeaderSpy,
    };
    mockNext = jest.fn();
  });

  describe("Basic Functionality", () => {
    it("should be a function that returns middleware", () => {
      const middleware = createSecurityHeadersMiddleware();
      expect(typeof middleware).toBe("function");
      expect(middleware.length).toBe(3); // (req, res, next)
    });

    it("should call next() after setting headers", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledTimes(1);
    });
  });

  describe("Security Headers - Default Configuration", () => {
    it("should set X-Content-Type-Options header", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "X-Content-Type-Options",
        "nosniff"
      );
    });

    it("should set X-Frame-Options header", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith("X-Frame-Options", "DENY");
    });

    it("should set X-XSS-Protection header", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "X-XSS-Protection",
        "1; mode=block"
      );
    });

    it("should set Strict-Transport-Security header", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );
    });

    it("should set Content-Security-Policy header", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Content-Security-Policy",
        "default-src 'self'"
      );
    });

    it("should set Referrer-Policy header", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Referrer-Policy",
        "no-referrer"
      );
    });

    it("should set Permissions-Policy header", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Permissions-Policy",
        "geolocation=(), microphone=(), camera=()"
      );
    });

    it("should set all 7 security headers", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Verify all 7 headers are set
      expect(setHeaderSpy).toHaveBeenCalledTimes(7);
    });
  });

  describe("Custom Configuration", () => {
    it("should allow custom Content-Security-Policy", () => {
      const customCSP = "default-src 'self'; script-src 'self' 'unsafe-inline'";
      const middleware = createSecurityHeadersMiddleware({
        contentSecurityPolicy: customCSP,
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Content-Security-Policy",
        customCSP
      );
    });

    it("should disable Strict-Transport-Security when configured", () => {
      const middleware = createSecurityHeadersMiddleware({
        strictTransportSecurity: false,
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      const hstsCalls = setHeaderSpy.mock.calls.filter(
        (call) => call[0] === "Strict-Transport-Security"
      );
      expect(hstsCalls.length).toBe(0);
    });

    it("should merge custom headers with default headers", () => {
      const middleware = createSecurityHeadersMiddleware({
        customHeaders: {
          "X-Custom-Header": "custom-value",
          "X-Another-Header": "another-value",
        },
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "X-Custom-Header",
        "custom-value"
      );
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "X-Another-Header",
        "another-value"
      );
      // Default headers should still be set
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "X-Content-Type-Options",
        "nosniff"
      );
    });

    it("should allow custom headers to override default headers", () => {
      const middleware = createSecurityHeadersMiddleware({
        customHeaders: {
          "X-Frame-Options": "SAMEORIGIN", // Override default DENY
        },
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledWith(
        "X-Frame-Options",
        "SAMEORIGIN"
      );
      // Should not set DENY
      const denyCalls = setHeaderSpy.mock.calls.filter(
        (call) => call[0] === "X-Frame-Options" && call[1] === "DENY"
      );
      expect(denyCalls.length).toBe(0);
    });
  });

  describe("Environment-based Configuration", () => {
    it("should use production settings when environment is production", () => {
      const middleware = createSecurityHeadersMiddleware({
        environment: "production",
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Production should have strict HSTS
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );
    });

    it("should use development settings when environment is development", () => {
      const middleware = createSecurityHeadersMiddleware({
        environment: "development",
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Development might have relaxed CSP for debugging
      const cspCalls = setHeaderSpy.mock.calls.find(
        (call) => call[0] === "Content-Security-Policy"
      );
      expect(cspCalls).toBeDefined();
    });

    it("should default to production settings when no environment specified", () => {
      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Should use strict production defaults
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );
    });
  });

  describe("Header Override Prevention", () => {
    it("should not override headers already set by application", () => {
      getHeaderSpy.mockImplementation((name: string) => {
        if (name === "X-Frame-Options") {
          return "SAMEORIGIN"; // Already set
        }
        return undefined;
      });

      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Should not override existing X-Frame-Options
      const frameOptionsCalls = setHeaderSpy.mock.calls.filter(
        (call) => call[0] === "X-Frame-Options"
      );
      expect(frameOptionsCalls.length).toBe(0);
    });

    it("should set headers that are not already present", () => {
      getHeaderSpy.mockImplementation((name: string) => {
        if (name === "X-Frame-Options") {
          return "SAMEORIGIN"; // Only this one is set
        }
        return undefined;
      });

      const middleware = createSecurityHeadersMiddleware();

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Should still set other headers
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "X-Content-Type-Options",
        "nosniff"
      );
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "X-XSS-Protection",
        "1; mode=block"
      );
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty custom headers", () => {
      const middleware = createSecurityHeadersMiddleware({
        customHeaders: {},
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Should still set default headers
      expect(setHeaderSpy).toHaveBeenCalledTimes(7);
    });

    it("should handle null/undefined in configuration", () => {
      const middleware = createSecurityHeadersMiddleware({
        contentSecurityPolicy: undefined,
        strictTransportSecurity: undefined as unknown as boolean,
      });

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Should use defaults
      expect(setHeaderSpy).toHaveBeenCalledWith(
        "Content-Security-Policy",
        "default-src 'self'"
      );
    });

    it("should work with minimal configuration", () => {
      const middleware = createSecurityHeadersMiddleware({});

      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(setHeaderSpy).toHaveBeenCalledTimes(7);
      expect(mockNext).toHaveBeenCalledTimes(1);
    });
  });
});

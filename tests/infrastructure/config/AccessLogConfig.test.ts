import { AccessLogConfig, AccessLogConfigType } from "../../../src/infrastructure/config/AccessLogConfig";

describe("AccessLogConfig", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset environment before each test
    process.env = { ...originalEnv };
    delete process.env.ACCESS_LOG_ENABLED;
    delete process.env.ACCESS_LOG_PROVIDER;
    delete process.env.ACCESS_LOG_FILE_PATH;
    delete process.env.ACCESS_LOG_INCLUDE_BODY;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("Default Configuration", () => {
    it("should return default configuration when no env vars are set", () => {
      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(true);
      expect(config.provider).toBe("console");
      expect(config.filePath).toBe("./logs/access.log");
      expect(config.includeBody).toBe(true);
    });
  });

  describe("ACCESS_LOG_ENABLED", () => {
    it("should parse 'true' as boolean true", () => {
      process.env.ACCESS_LOG_ENABLED = "true";

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(true);
    });

    it("should parse 'false' as boolean false", () => {
      process.env.ACCESS_LOG_ENABLED = "false";

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(false);
    });

    it("should handle case insensitive 'TRUE'", () => {
      process.env.ACCESS_LOG_ENABLED = "TRUE";

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(true);
    });

    it("should handle case insensitive 'FALSE'", () => {
      process.env.ACCESS_LOG_ENABLED = "FALSE";

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(false);
    });

    it("should default to true for invalid values", () => {
      process.env.ACCESS_LOG_ENABLED = "invalid";

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(true);
    });

    it("should handle '1' as true", () => {
      process.env.ACCESS_LOG_ENABLED = "1";

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(true);
    });

    it("should handle '0' as false", () => {
      process.env.ACCESS_LOG_ENABLED = "0";

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(false);
    });
  });

  describe("ACCESS_LOG_PROVIDER", () => {
    it("should accept 'console' provider", () => {
      process.env.ACCESS_LOG_PROVIDER = "console";

      const config = AccessLogConfig.fromEnv();

      expect(config.provider).toBe("console");
    });

    it("should accept 'file' provider", () => {
      process.env.ACCESS_LOG_PROVIDER = "file";

      const config = AccessLogConfig.fromEnv();

      expect(config.provider).toBe("file");
    });

    it("should default to 'console' for invalid provider", () => {
      process.env.ACCESS_LOG_PROVIDER = "invalid";

      const config = AccessLogConfig.fromEnv();

      expect(config.provider).toBe("console");
    });

    it("should default to 'console' for empty string", () => {
      process.env.ACCESS_LOG_PROVIDER = "";

      const config = AccessLogConfig.fromEnv();

      expect(config.provider).toBe("console");
    });

    it("should handle case insensitive 'CONSOLE'", () => {
      process.env.ACCESS_LOG_PROVIDER = "CONSOLE";

      const config = AccessLogConfig.fromEnv();

      expect(config.provider).toBe("console");
    });

    it("should handle case insensitive 'FILE'", () => {
      process.env.ACCESS_LOG_PROVIDER = "FILE";

      const config = AccessLogConfig.fromEnv();

      expect(config.provider).toBe("file");
    });
  });

  describe("ACCESS_LOG_FILE_PATH", () => {
    it("should use custom file path when provided", () => {
      process.env.ACCESS_LOG_FILE_PATH = "/var/log/app/access.log";

      const config = AccessLogConfig.fromEnv();

      expect(config.filePath).toBe("/var/log/app/access.log");
    });

    it("should use relative file path when provided", () => {
      process.env.ACCESS_LOG_FILE_PATH = "./logs/custom-access.log";

      const config = AccessLogConfig.fromEnv();

      expect(config.filePath).toBe("./logs/custom-access.log");
    });

    it("should default to './logs/access.log' when empty", () => {
      process.env.ACCESS_LOG_FILE_PATH = "";

      const config = AccessLogConfig.fromEnv();

      expect(config.filePath).toBe("./logs/access.log");
    });

    it("should trim whitespace from file path", () => {
      process.env.ACCESS_LOG_FILE_PATH = "  /var/log/access.log  ";

      const config = AccessLogConfig.fromEnv();

      expect(config.filePath).toBe("/var/log/access.log");
    });

    it("should handle Windows-style paths", () => {
      process.env.ACCESS_LOG_FILE_PATH = "C:\\logs\\access.log";

      const config = AccessLogConfig.fromEnv();

      expect(config.filePath).toBe("C:\\logs\\access.log");
    });
  });

  describe("ACCESS_LOG_INCLUDE_BODY", () => {
    it("should parse 'true' as boolean true", () => {
      process.env.ACCESS_LOG_INCLUDE_BODY = "true";

      const config = AccessLogConfig.fromEnv();

      expect(config.includeBody).toBe(true);
    });

    it("should parse 'false' as boolean false", () => {
      process.env.ACCESS_LOG_INCLUDE_BODY = "false";

      const config = AccessLogConfig.fromEnv();

      expect(config.includeBody).toBe(false);
    });

    it("should handle case insensitive 'TRUE'", () => {
      process.env.ACCESS_LOG_INCLUDE_BODY = "TRUE";

      const config = AccessLogConfig.fromEnv();

      expect(config.includeBody).toBe(true);
    });

    it("should handle '1' as true", () => {
      process.env.ACCESS_LOG_INCLUDE_BODY = "1";

      const config = AccessLogConfig.fromEnv();

      expect(config.includeBody).toBe(true);
    });

    it("should handle '0' as false", () => {
      process.env.ACCESS_LOG_INCLUDE_BODY = "0";

      const config = AccessLogConfig.fromEnv();

      expect(config.includeBody).toBe(false);
    });

    it("should default to true for invalid values", () => {
      process.env.ACCESS_LOG_INCLUDE_BODY = "invalid";

      const config = AccessLogConfig.fromEnv();

      expect(config.includeBody).toBe(true);
    });
  });

  describe("Complete Configuration", () => {
    it("should parse all environment variables together", () => {
      process.env.ACCESS_LOG_ENABLED = "true";
      process.env.ACCESS_LOG_PROVIDER = "file";
      process.env.ACCESS_LOG_FILE_PATH = "/var/log/app.log";
      process.env.ACCESS_LOG_INCLUDE_BODY = "false";

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(true);
      expect(config.provider).toBe("file");
      expect(config.filePath).toBe("/var/log/app.log");
      expect(config.includeBody).toBe(false);
    });

    it("should handle mixed default and custom values", () => {
      process.env.ACCESS_LOG_PROVIDER = "file";
      process.env.ACCESS_LOG_FILE_PATH = "/custom/path.log";
      // Leave enabled and includeBody as defaults

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(true); // default
      expect(config.provider).toBe("file"); // custom
      expect(config.filePath).toBe("/custom/path.log"); // custom
      expect(config.includeBody).toBe(true); // default
    });

    it("should handle disabled logging", () => {
      process.env.ACCESS_LOG_ENABLED = "false";
      // Other values shouldn't matter if disabled
      process.env.ACCESS_LOG_PROVIDER = "file";
      process.env.ACCESS_LOG_FILE_PATH = "/var/log/app.log";

      const config = AccessLogConfig.fromEnv();

      expect(config.enabled).toBe(false);
      // But other config should still be parsed correctly
      expect(config.provider).toBe("file");
      expect(config.filePath).toBe("/var/log/app.log");
    });
  });

  describe("Type Safety", () => {
    it("should return correct TypeScript type", () => {
      const config: AccessLogConfigType = AccessLogConfig.fromEnv();

      expect(config).toHaveProperty("enabled");
      expect(config).toHaveProperty("provider");
      expect(config).toHaveProperty("filePath");
      expect(config).toHaveProperty("includeBody");
    });
  });
});

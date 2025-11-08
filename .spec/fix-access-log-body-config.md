# Fix: Access Log Body Config

**Status**: Completed  
**Started**: 2025-11-08  
**Completed**: 2025-11-08  
**Severity**: Medium

## Bug Description

`AccessLogConfig.includeBody` is parsed from the environment but never used. Request and response bodies are always logged, which violates configurability and may expose sensitive information when the flag should disable body logging.

## Expected vs Actual Behavior

**Expected**:  
When `ACCESS_LOG_INCLUDE_BODY=false`, the middleware should omit `requestBody` and `responseBody` from logged entries.

**Actual**:  
Bodies are always included regardless of configuration.

## Reproduction Steps

1. Set `ACCESS_LOG_INCLUDE_BODY=false` in the environment.  
2. Start the server and trigger any non-`/health` endpoint.  
3. Observe logged entries (console or file).  
4. `requestBody` and `responseBody` are still present.

## Root Cause Analysis

**Cause**: Middleware ignores the `includeBody` flag entirely.  
**Location**: `src/infrastructure/middleware/AccessLogMiddleware.ts` lines 12-49.  
**Reason**: Flag never threaded into middleware, so bodies are always captured.

## Tasks

### Investigation
- [x] Locate affected code
- [x] Reproduce bug locally
- [x] Identify root cause
- [x] Document findings

### Test Creation (TDD)
- [x] Write failing test that reproduces bug
- [x] Verify test fails for correct reason

### Implementation
- [x] Fix the bug with minimal changes
- [x] Verify fix passes new test
- [x] Verify no regressions (all tests pass)

### Validation
- [x] Run full test suite (100% coverage)
- [x] Run architecture validator
- [x] Run linting
- [x] Manual verification

## Progress

- Total Tasks: 13  
- Completed: 13  
- Completion: 100%

## Fix Summary

**What was changed**: Threaded the `includeBody` flag through `createAccessLogMiddleware` (with a new options parameter) and the DI wiring in `src/index.ts`, and added tests that assert the flag’s behavior.
**Why this fixes it**: The middleware now conditionally captures request/response bodies only when the flag is true, so disabling it prevents sensitive payloads from being logged.
**Impact**: Access logs remain unchanged by default, but deployments can now omit bodies without further code changes.

## Test Coverage

- Tests Added: 2  
- Bug Reproduction Test: `should omit request and response bodies when includeBody is false`
- Regression Tests: `should include bodies when includeBody is true`

## Files Changed

- src/infrastructure/middleware/AccessLogMiddleware.ts
- src/index.ts
- tests/infrastructure/middleware/AccessLogMiddleware.test.ts
- .spec/fix-access-log-body-config.md

## Notes

### Related Bugs
- None

### Prevention
- Ensure new config flags are asserted in middleware tests.

### References
- Commit: _TBD_  
- Related Issue: _TBD_

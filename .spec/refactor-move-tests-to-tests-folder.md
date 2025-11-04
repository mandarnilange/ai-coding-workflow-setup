# Refactor: Move Tests to /tests Folder

**Status**: In Progress
**Started**: 2025-11-04
**Completed**: (pending)
**Priority**: Medium

## Overview
Reorganize test files by moving all tests from `/src` folder to a dedicated `/tests` folder. This improves project organization by separating test code from production code while maintaining the same directory structure.

## Current State
- 18 test files located in `/src` directory across different layers
- Jest configured with roots: ['<rootDir>/src']
- Tests currently co-located with implementation files

## Target State
- All test files moved to `/tests` directory
- Directory structure in `/tests` mirrors `/src` structure
- Jest configured with roots: ['<rootDir>/tests']
- Import paths updated to reference `/src` from `/tests`

## Tasks

### Planning & Preparation
- [x] Analyze current test file locations
  - Status: Done
  - Notes: Found 18 test files across domain, application, infrastructure, presentation, di, and e2e
- [ ] Create directory structure plan
  - Status: Pending

### Implementation
- [ ] Create `/tests` directory structure
  - Status: Pending
  - Create: tests/domain/entities/
  - Create: tests/application/use-cases/
  - Create: tests/infrastructure/repositories/
  - Create: tests/infrastructure/middleware/
  - Create: tests/infrastructure/config/
  - Create: tests/infrastructure/logging/
  - Create: tests/presentation/controllers/
  - Create: tests/presentation/routes/
  - Create: tests/di/
  - Create: tests/e2e/

- [ ] Move test files to new structure
  - Status: Pending
  - Move: src/domain/entities/User.test.ts → tests/domain/entities/User.test.ts
  - Move: src/application/use-cases/*.test.ts → tests/application/use-cases/
  - Move: src/infrastructure/**/*.test.ts → tests/infrastructure/
  - Move: src/presentation/**/*.test.ts → tests/presentation/
  - Move: src/di/container.test.ts → tests/di/container.test.ts
  - Move: src/e2e/api.e2e.test.ts → tests/e2e/api.e2e.test.ts

- [ ] Update import paths in test files
  - Status: Pending
  - Update relative imports from '../' to '../../src/' pattern
  - All 18 test files need import path updates

- [ ] Update jest.config.js
  - Status: Pending
  - Change roots: ['<rootDir>/src'] to roots: ['<rootDir>/tests']
  - Update collectCoverageFrom to still reference src/**/*.ts

- [ ] Update tsconfig.json (if needed)
  - Status: Pending
  - Add tests directory to include or create separate tsconfig for tests

### Validation
- [ ] Run test suite to verify all tests pass
  - Status: Pending
  - Command: npm test
  - Verify: All 18 test files run successfully

- [ ] Verify test coverage remains 100%
  - Status: Pending
  - Command: npm run test:coverage
  - Verify: Coverage thresholds met

- [ ] Run test-runner-analyzer agent
  - Status: Pending
  - Verify: No test failures, coverage report looks good

- [ ] Run clean-architecture-validator
  - Status: Pending
  - Verify: No new violations introduced

### Cleanup
- [ ] Remove empty test file references from /src
  - Status: Pending
  - Verify no .test.ts files remain in /src

- [ ] Update .gitignore if needed
  - Status: Pending
  - Ensure tests/ directory is not ignored

## Progress
- Total Tasks: 15
- Completed: 1
- In Progress: 0
- Blocked: 0
- Completion: 7%

## Notes
- Refactoring only - no logic changes
- All tests must continue to pass
- Maintain same test coverage (100%)
- Import paths are the main change needed in test files

## Related
- Commits: (pending)
- PRs: (pending)
- Issues: (pending)

## Test Files to Move (18 total)
1. src/domain/entities/User.test.ts
2. src/di/container.test.ts
3. src/application/use-cases/CreateUser.test.ts
4. src/application/use-cases/UpdateUser.test.ts
5. src/application/use-cases/DeleteUser.test.ts
6. src/application/use-cases/GetUsers.test.ts
7. src/application/use-cases/GetUserById.test.ts
8. src/infrastructure/repositories/InMemoryUserRepository.test.ts
9. src/infrastructure/middleware/CorsMiddleware.test.ts
10. src/infrastructure/middleware/SecurityHeadersMiddleware.test.ts
11. src/infrastructure/middleware/AccessLogMiddleware.test.ts
12. src/infrastructure/config/MiddlewareConfig.test.ts
13. src/infrastructure/config/AccessLogConfig.test.ts
14. src/infrastructure/logging/ConsoleAccessLogger.test.ts
15. src/infrastructure/logging/FileAccessLogger.test.ts
16. src/presentation/controllers/UserController.test.ts
17. src/presentation/routes/userRoutes.test.ts
18. src/e2e/api.e2e.test.ts

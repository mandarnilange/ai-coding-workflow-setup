# Feature: End-to-End API Tests

**Status**: In Progress
**Started**: 2025-11-04
**Completed**: -
**Priority**: High

## Overview
Implement comprehensive end-to-end (E2E) tests to verify the REST API endpoints work correctly when integrated together. These tests will use supertest to make real HTTP requests against the Express application and validate responses, status codes, and data integrity across all CRUD operations.

## Goals
- Verify all 5 REST API endpoints function correctly in integration
- Test real HTTP requests/responses (not mocked controllers)
- Validate complete request-response cycle
- Ensure proper status codes and JSON responses
- Test error scenarios (404, 400, etc.)
- Maintain or improve test coverage (currently 97.82%)

## Tasks

### Research & Planning
- [x] Explore existing API endpoints and test structure
  - Status: Done
  - Notes: Found 5 CRUD endpoints, supertest already installed, existing unit tests use mocking
- [ ] Review E2E test patterns and supertest setup
  - Status: Pending
  - Notes: Need to decide on test isolation strategy (shared app instance vs fresh per test)

### Implementation

#### E2E Test Infrastructure
- [ ] Create E2E test file structure
  - Status: Pending
  - Notes: Create `src/e2e/api.e2e.test.ts` or similar location
- [ ] Set up Express app instance for testing
  - Status: Pending
  - Notes: Import app, ensure clean state between tests
- [ ] Configure test data setup/teardown
  - Status: Pending
  - Notes: Reset in-memory repository before each test

#### Test Implementation (TDD Approach)
- [ ] Write E2E test for GET /api/users (list all)
  - Status: Pending
  - Notes: Test empty list, multiple users, response format
- [ ] Write E2E test for POST /api/users (create)
  - Status: Pending
  - Notes: Test successful creation (201), validation errors (400), duplicate handling
- [ ] Write E2E test for GET /api/users/:id (get by id)
  - Status: Pending
  - Notes: Test successful retrieval (200), not found (404)
- [ ] Write E2E test for PUT /api/users/:id (update)
  - Status: Pending
  - Notes: Test successful update (200), not found (404), validation
- [ ] Write E2E test for DELETE /api/users/:id (delete)
  - Status: Pending
  - Notes: Test successful deletion (204), not found (404)
- [ ] Write E2E test for GET /health (health check)
  - Status: Pending
  - Notes: Simple sanity test

#### Integration Scenarios
- [ ] Test full CRUD workflow (create → read → update → delete)
  - Status: Pending
  - Notes: End-to-end user lifecycle
- [ ] Test error handling across endpoints
  - Status: Pending
  - Notes: Invalid IDs, missing fields, malformed requests

### Validation
- [ ] Run E2E test suite
  - Status: Pending
  - Notes: `npm test` - ensure all E2E tests pass
- [ ] Verify test coverage maintained/improved
  - Status: Pending
  - Notes: `npm run test:coverage` - target: maintain 97%+
- [ ] Run clean-architecture-validator
  - Status: Pending
  - Notes: Ensure no violations introduced
- [ ] Run pre-commit-analyzer
  - Status: Pending
  - Notes: Static analysis and compliance check

### Documentation
- [ ] Update README with E2E test information
  - Status: Pending
  - Notes: Document how to run E2E tests
- [ ] Add inline comments for complex test scenarios
  - Status: Pending
  - Notes: Explain test setup/assertions where needed

## Progress
- Total Tasks: 18
- Completed: 1
- In Progress: 0
- Blocked: 0
- Completion: 5.6%

## Technical Decisions

### Test Location
- **Decision**: Create `src/e2e/` directory for E2E tests
- **Rationale**: Separates E2E tests from unit tests, clear organization
- **Alternative**: Co-locate with unit tests (rejected - harder to identify test type)

### Test Isolation
- **Decision**: Use in-memory repository, reset between tests
- **Rationale**: Fast execution, no external dependencies, predictable state
- **Alternative**: Mock database (rejected - defeats purpose of E2E testing)

### Test Structure
- **Decision**: AAA pattern (Arrange-Act-Assert)
- **Rationale**: Consistent with existing unit tests, clear test structure
- **Pattern**: Setup data → Make HTTP request → Verify response

## Test Coverage Goals
- **Current Coverage**: 97.82% statements, 100% branches, 100% lines
- **Target Coverage**: Maintain or exceed 97%
- **New Tests**: ~10-15 E2E test cases
- **Focus**: Integration scenarios not covered by unit tests

## Dependencies
- **supertest** (^6.3.3): Already installed ✅
- **jest** (^29.7.0): Already configured ✅
- **express**: Application under test ✅

## Notes
- E2E tests complement existing unit tests (don't replace them)
- Unit tests mock use cases, E2E tests use real implementations
- In-memory repository makes tests fast and isolated
- Tests will verify the complete request-response cycle
- Focus on happy paths AND error scenarios

## Related
- Existing Unit Tests: `src/presentation/**/*.test.ts`
- API Routes: `src/presentation/routes/userRoutes.ts`
- Controller: `src/presentation/controllers/UserController.ts`
- Repository: `src/infrastructure/repositories/InMemoryUserRepository.ts`

## Blockers
- None currently

## Success Criteria
- ✅ All E2E tests pass
- ✅ Coverage maintained at 97%+
- ✅ Clean architecture validated
- ✅ Pre-commit checks pass
- ✅ All 5 CRUD endpoints covered
- ✅ Error scenarios tested
- ✅ Integration workflow tested

# Project Instructions for Claude Code

## Project Overview

This is a REST API application built with TypeScript, Express, and Clean Architecture principles. The project follows strict TDD (Test-Driven Development) and maintains 100% test coverage.

**Tech Stack:**
- Language: TypeScript (strict mode)
- Framework: Express.js
- Testing: Jest with ts-jest
- Architecture: Clean Architecture (Uncle Bob's principles)

**Architecture Layers:**
1. **Domain** (`src/domain/`): Entities and repository interfaces (core business logic)
2. **Application** (`src/application/`): Use cases (application business rules)
3. **Infrastructure** (`src/infrastructure/`): Concrete implementations (databases, external services)
4. **Presentation** (`src/presentation/`): Controllers and routes (API layer)
5. **DI** (`src/di/`): Dependency injection container

---

## Core Principles

### 1. Test-Driven Development (TDD)
- **ALWAYS write tests BEFORE implementation code**
- Use the `tdd-workflow` skill for ALL feature implementations, bug fixes, and refactoring
- Maintain 100% test coverage (statements, branches, functions, lines)
- Test file naming: `*.test.ts` next to implementation files

### 2. Clean Architecture Compliance
- Use the `clean-architecture-validator` skill to validate architecture compliance
- **Dependency Rule**: Dependencies must point inward only
  - Domain → Nothing (pure business logic)
  - Application → Domain only
  - Infrastructure → Application + Domain
  - Presentation → Application + Domain (never Infrastructure directly)
- No cross-layer violations

### 3. Task Tracking
- Use the `task-tracker` skill when starting new work
- Update `.spec/overall-status.md` after commits or significant progress
- Track features in `.spec/feature-*.md` files

---

## Workflow for New Features

When implementing a new feature, follow this exact workflow:

### Phase 1: Planning & Setup (Parallel)
```
Run in parallel:
1. Invoke `task-tracker` skill → Create feature spec in .spec/
2. Task agent (Explore) → Understand existing codebase structure
3. Task agent (Plan) → Draft implementation plan with TDD steps
```

### Phase 2: TDD Implementation
```
1. Invoke `tdd-workflow` skill → This will enforce test-first development
   - Write failing test
   - Write minimal code to pass
   - Refactor
   - Repeat
2. Follow layer-by-layer approach:
   a. Domain (entities, interfaces) with tests
   b. Application (use cases) with tests
   c. Infrastructure (implementations) with tests
   d. Presentation (controllers, routes) with tests
```

### Phase 3: Validation (Parallel)
```
Run in parallel:
1. `test-runner-analyzer` agent → Run full test suite, verify coverage
2. `clean-architecture-validator` skill → Validate architecture compliance
3. `pre-commit-analyzer` agent → Static code analysis
```

### Phase 4: Finalization
```
1. Task agent (task-manager) → Update .spec/ files with completion status
2. Create git commit (standard workflow)
3. Update overall-status.md with new statistics
```

---

## Workflow for Bug Fixes

### Phase 1: Investigation (Parallel)
```
Run in parallel:
1. Task agent (Explore) → Find related code and tests
2. Grep/Read → Examine failing code
```

### Phase 2: TDD Fix
```
1. Invoke `tdd-workflow` skill
2. Write failing test that reproduces the bug
3. Fix the bug with minimal code changes
4. Ensure all tests pass
```

### Phase 3: Validation (Parallel)
```
Run in parallel:
1. `test-runner-analyzer` agent → Verify all tests pass
2. `clean-architecture-validator` skill → Ensure no violations introduced
```

---

## Workflow for Refactoring

### Phase 1: Safety Check
```
1. `test-runner-analyzer` agent → Ensure 100% tests passing before refactoring
2. Task agent (Explore) → Understand code to be refactored
```

### Phase 2: Refactor with TDD
```
1. Invoke `tdd-workflow` skill
2. Refactor incrementally with tests green at each step
3. Do NOT change test behavior (only structure)
```

### Phase 3: Validation (Parallel)
```
Run in parallel:
1. `test-runner-analyzer` agent → Verify all tests still pass
2. `clean-architecture-validator` skill → Confirm architecture still compliant
```

---

## Pre-Commit Workflow (Automatic)

Before EVERY commit, automatically run in parallel:

```
Run in parallel:
1. `pre-commit-analyzer` agent → Static analysis, linting, formatting
2. `test-runner-analyzer` agent → Full test suite + coverage report
3. `clean-architecture-validator` skill → Architecture validation
```

**Only proceed with commit if all three pass.**

---

## Agent Usage Guidelines

### When to Use Each Agent/Skill

#### Skills (Use `Skill` tool)
1. **`tdd-workflow`**:
   - REQUIRED for all implementation work
   - Features, bugs, refactoring
   - Enforces test-first discipline

2. **`clean-architecture-validator`**:
   - After implementing new layers/modules
   - Before commits (parallel with other validations)
   - When adding new dependencies

3. **`task-tracker`**:
   - Start of new feature/epic
   - After commits (update progress)
   - When sprint/milestone changes

#### Agents (Use `Task` tool)

1. **`Explore` agent** (thoroughness: quick/medium/very thorough):
   - Codebase exploration
   - Finding files by patterns
   - Understanding existing implementations
   - Quick searches

2. **`Plan` agent**:
   - Complex feature planning
   - Breaking down large tasks
   - Architecture decisions

3. **`test-runner-analyzer` agent**:
   - Execute tests with detailed analysis
   - Coverage reports
   - Pre-commit validation
   - CI/CD failure investigation

4. **`pre-commit-analyzer` agent**:
   - Static code analysis
   - Compliance checking
   - Before every commit (automatic)

5. **`task-manager` agent**:
   - Update .spec/ task files
   - Sync progress after commits
   - Overall status updates

---

## Parallel Execution Strategy

### Maximum Parallelization Rules

1. **Independent Reads**: Always run in parallel
   ```
   Example: Reading multiple files, Glob + Grep, multiple file searches
   ```

2. **Validation Phase**: Always run validators in parallel
   ```
   test-runner-analyzer + clean-architecture-validator + pre-commit-analyzer
   ```

3. **Investigation Phase**: Parallel exploration
   ```
   Multiple Explore agents with different search patterns
   ```

4. **Never Parallel**: Sequential operations
   - Write → Read (must write first)
   - Test → Fix → Test (TDD cycle)
   - Implementation → Validation (implement first)

### Example Parallel Invocations

**Starting a new feature:**
```
Single message with multiple Task tool calls:
- Task(subagent_type="Explore", prompt="Find all user-related code...")
- Task(subagent_type="Plan", prompt="Plan CRUD operations implementation...")
- Skill(command="task-tracker")
```

**Pre-commit validation:**
```
Single message with multiple tool calls:
- Task(subagent_type="test-runner-analyzer", prompt="Run full test suite...")
- Task(subagent_type="pre-commit-analyzer", prompt="Analyze code quality...")
- Skill(command="clean-architecture-validator")
```

---

## Code Quality Standards

### TypeScript
- Strict mode enabled
- Zero type errors tolerated
- Explicit return types for public APIs
- No `any` types (use `unknown` with type guards)

### Testing
- Jest with ts-jest
- Test structure: Arrange-Act-Assert (AAA)
- Mock external dependencies
- Test file next to implementation: `Foo.ts` → `Foo.test.ts`
- Coverage: 100% (statements, branches, functions, lines)

### Naming Conventions
- Classes: PascalCase (`UserController`, `GetUsers`)
- Files: PascalCase for classes (`User.ts`), camelCase for configs
- Interfaces: PascalCase, no `I` prefix (`UserRepository`)
- Use cases: Verb-noun pattern (`CreateUser`, `GetUsers`, `DeleteUser`)
- Test descriptions: "should [expected behavior] when [condition]"

### Architecture Rules
- **Domain layer**: No external dependencies, pure TypeScript
- **Application layer**: Only domain dependencies
- **Infrastructure layer**: Concrete implementations, external libs allowed
- **Presentation layer**: Thin controllers, delegate to use cases
- **DI Container**: Central place for wiring dependencies

---

## Git Commit Standards

### Commit Message Format
```
<type>: <subject>

<optional body>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code refactoring
- `test`: Adding/updating tests
- `docs`: Documentation changes
- `chore`: Maintenance tasks

**Rules:**
- Subject: imperative mood, lowercase, no period, <50 chars
- Body: explain WHY, not WHAT (optional)
- No Claude-specific comments in commits

---

## Common Commands

### Development
```bash
npm run dev          # Start dev server
npm run build        # Build TypeScript
npm start           # Run production build
```

### Testing
```bash
npm test            # Run tests
npm run test:watch  # Watch mode
npm run test:coverage  # With coverage report
```

### Pre-Commit Checklist
- [ ] All tests pass (`npm test`)
- [ ] Coverage at 100% (`npm run test:coverage`)
- [ ] TypeScript compiles (`npm run build`)
- [ ] Architecture validated (`clean-architecture-validator`)
- [ ] Static analysis passes (`pre-commit-analyzer`)

---

## Special Instructions for Claude

### When User Asks to Implement a Feature
1. **DO NOT start coding immediately**
2. Invoke `tdd-workflow` skill first (it will guide you)
3. Invoke `task-tracker` skill to create tracking file
4. Use parallel agents for exploration/planning
5. Follow TDD: Test → Code → Refactor

### When User Wants to Commit
1. **DO NOT commit immediately**
2. Run parallel validation:
   - `test-runner-analyzer` agent
   - `pre-commit-analyzer` agent
   - `clean-architecture-validator` skill
3. Fix any issues found
4. Then proceed with commit

### When User Reports a Bug
1. Use Explore agent to find related code
2. Invoke `tdd-workflow` skill
3. Write failing test first
4. Fix with minimal changes
5. Validate with `test-runner-analyzer`

### When Architecture is Unclear
1. Invoke `clean-architecture-validator` skill
2. Review validation report
3. Fix violations if found
4. Re-validate

---

## Error Handling Patterns

### Use Case Error Handling
```typescript
// Return Result type pattern
type Result<T> = { success: true; data: T } | { success: false; error: string };
```

### Controller Error Handling
```typescript
// HTTP status codes
- 200: Success (GET, PUT)
- 201: Created (POST)
- 204: No Content (DELETE)
- 400: Bad Request (validation)
- 404: Not Found
- 500: Internal Server Error
```

---

## Project Statistics to Maintain

Track in `.spec/overall-status.md`:
- Total features (completed/in-progress/blocked)
- Lines of code (production + tests)
- Test coverage percentage (must be 100%)
- Test count (suites and individual tests)
- Open/completed tasks
- Recent git commits

---

## Troubleshooting

### Tests Failing
1. Run `test-runner-analyzer` agent for detailed diagnostics
2. Check test file exists next to implementation
3. Verify mocks are correctly set up
4. Ensure no cross-layer violations

### TypeScript Errors
1. Run `npm run build` to see all errors
2. Check strict mode compliance
3. Verify import paths
4. Ensure types are exported correctly

### Architecture Violations
1. Run `clean-architecture-validator` skill
2. Review dependency graph
3. Move code to correct layer
4. Update imports

---

## Summary: Key Behaviors

1. **Always TDD**: Use `tdd-workflow` skill for implementation
2. **Always Validate**: Use parallel agents before commits
3. **Always Track**: Use `task-tracker` skill for progress
4. **Maximize Parallelism**: Run independent tasks concurrently
5. **Maintain Quality**: 100% coverage, zero violations, zero type errors

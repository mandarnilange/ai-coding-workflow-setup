# Architecture Validation Playbook

**Purpose**: Validate Clean Architecture compliance (dependency rules).

**When to use**: Before commits, after implementing new layers/modules.

---

## Clean Architecture Principles

### The Dependency Rule

**Dependencies must point INWARD only** (toward the domain).

```
┌─────────────────────────────────────┐
│   Presentation (Controllers/Routes) │ ────┐
└─────────────────────────────────────┘     │
                                            ↓
┌─────────────────────────────────────┐     │
│   Infrastructure (Repositories)     │ ────┤
└─────────────────────────────────────┘     │
                                            ↓
┌─────────────────────────────────────┐     │
│   Application (Use Cases)           │ ────┤
└─────────────────────────────────────┘     │
                                            ↓
┌─────────────────────────────────────┐     │
│   Domain (Entities/Interfaces)      │ ←───┘
└─────────────────────────────────────┘

All arrows point INWARD (toward Domain)
```

### Allowed Dependencies

From `.workflow/config.yml`:

| Layer | Can Depend On |
|-------|---------------|
| Domain | Nothing (pure TypeScript) |
| Application | Domain only |
| Infrastructure | Application + Domain |
| Presentation | Application + Domain (NOT Infrastructure) |
| DI | All layers (wires everything) |

---

## Step 1: Read Project Structure

### 1.1 Identify Layer Directories

```bash
ls -la src/
```

Expected structure:
```
src/
├── domain/          # Pure business logic
├── application/     # Use cases
├── infrastructure/  # Implementations
├── presentation/    # Controllers, routes
└── di/              # Dependency injection
```

### 1.2 List All Source Files

```bash
find src/ -name "*.ts" -type f
```

Note all files in each layer.

---

## Step 2: Check Domain Layer (No Dependencies)

### 2.1 Find All Domain Files

```bash
find src/domain/ -name "*.ts" -type f
```

### 2.2 Check Imports in Domain Files

For each domain file, check imports:

```bash
grep -n "^import" src/domain/**/*.ts
```

**Validation Rules**:

✅ **Allowed in Domain**:
- No imports from other project layers
- Only TypeScript built-ins
- Only type imports (if truly needed)

❌ **NOT Allowed in Domain**:
- Imports from `application/`
- Imports from `infrastructure/`
- Imports from `presentation/`
- Imports from `di/`
- External libraries (except pure type definitions)

**Example**:
```typescript
// ✅ ALLOWED in Domain
export interface User {
  id: string
  name: string
  email: string
}

export interface UserRepository {
  findAll(): Promise<User[]>
}

// ❌ NOT ALLOWED in Domain
import { SomeUseCase } from '../application/SomeUseCase' // Violates rule
import express from 'express' // External dependency
```

### 2.3 Report Domain Violations

If violations found:
```
❌ Domain Layer Violations

File: src/domain/User.ts
Line 3: import { SomeUseCase } from '../application/SomeUseCase'
Reason: Domain cannot depend on Application layer

Action required:
- Remove the import
- Move shared code to Domain
- Use dependency injection instead
```

---

## Step 3: Check Application Layer (Domain Only)

### 3.1 Find All Application Files

```bash
find src/application/ -name "*.ts" -type f
```

### 3.2 Check Imports in Application Files

```bash
grep -n "^import.*from.*'\.\." src/application/**/*.ts
```

**Validation Rules**:

✅ **Allowed in Application**:
- Imports from `domain/`
- TypeScript built-ins
- Pure libraries (no framework-specific code)

❌ **NOT Allowed in Application**:
- Imports from `infrastructure/`
- Imports from `presentation/`
- Imports from `di/`
- Framework imports (Express, etc.)

**Example**:
```typescript
// ✅ ALLOWED in Application
import { User, UserRepository } from '../domain/User'

export class GetUsers {
  constructor(private repository: UserRepository) {}

  async execute() {
    return await this.repository.findAll()
  }
}

// ❌ NOT ALLOWED in Application
import { InMemoryUserRepository } from '../infrastructure/InMemoryUserRepository'
import { Request, Response } from 'express'
```

### 3.3 Report Application Violations

If violations found:
```
❌ Application Layer Violations

File: src/application/GetUsers.ts
Line 5: import { InMemoryUserRepository } from '../infrastructure/...'
Reason: Application cannot depend on Infrastructure layer

Action required:
- Use interface (UserRepository) instead
- Inject concrete implementation via DI
```

---

## Step 4: Check Infrastructure Layer (Application + Domain)

### 4.1 Find All Infrastructure Files

```bash
find src/infrastructure/ -name "*.ts" -type f
```

### 4.2 Check Imports

```bash
grep -n "^import.*from.*'\.\." src/infrastructure/**/*.ts
```

**Validation Rules**:

✅ **Allowed in Infrastructure**:
- Imports from `domain/`
- Imports from `application/`
- External libraries
- Framework code (Express, databases, etc.)

❌ **NOT Allowed in Infrastructure**:
- Imports from `presentation/`
- Imports from `di/`

**Example**:
```typescript
// ✅ ALLOWED in Infrastructure
import { User, UserRepository } from '../domain/User'

export class InMemoryUserRepository implements UserRepository {
  private users: User[] = []

  async findAll(): Promise<User[]> {
    return this.users
  }
}

// ❌ NOT ALLOWED in Infrastructure
import { UserController } from '../presentation/UserController'
```

---

## Step 5: Check Presentation Layer (Application + Domain)

### 5.1 Find All Presentation Files

```bash
find src/presentation/ -name "*.ts" -type f
```

### 5.2 Check Imports

```bash
grep -n "^import.*from.*'\.\." src/presentation/**/*.ts
```

**Validation Rules**:

✅ **Allowed in Presentation**:
- Imports from `domain/`
- Imports from `application/`
- Framework imports (Express Request/Response)

❌ **NOT Allowed in Presentation**:
- Imports from `infrastructure/` (CRITICAL)
- Imports from `di/`

**Example**:
```typescript
// ✅ ALLOWED in Presentation
import { GetUsers } from '../application/GetUsers'
import { Request, Response } from 'express'

export class UserController {
  constructor(private getUsers: GetUsers) {}

  async getAll(req: Request, res: Response) {
    const result = await this.getUsers.execute()
    res.json(result)
  }
}

// ❌ NOT ALLOWED in Presentation
import { InMemoryUserRepository } from '../infrastructure/InMemoryUserRepository'
```

**This is the most common violation** - Presentation should NEVER import from Infrastructure directly.

---

## Step 6: Generate Validation Report

### 6.1 Summarize Findings

Collect all violations from Steps 2-5.

### 6.2 Count Violations by Type

```
Architecture Validation Report
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Violations by Layer:
- Domain: {count}
- Application: {count}
- Infrastructure: {count}
- Presentation: {count}

Total Violations: {total}
```

### 6.3 Provide Detailed Report

For each violation:
```
Violation #{number}
━━━━━━━━━━━━━━━━
Layer: {layer name}
File: {file path}:{line number}
Code: {import statement}
Rule: {which rule violated}
Fix: {how to fix}
```

---

## Step 7: Pass/Fail Decision

### If Zero Violations:

```
✅ Architecture Validation PASSED

Clean Architecture Compliance: 100%

All layers respect dependency rules:
✅ Domain: No dependencies
✅ Application: Domain only
✅ Infrastructure: Application + Domain
✅ Presentation: Application + Domain

No violations found.
```

**Exit code: 0**

### If Any Violations:

```
❌ Architecture Validation FAILED

Total Violations: {count}

Please fix violations before committing.

See detailed report above for specific issues.
```

**Exit code: 1**

---

## Common Violations and Fixes

### Violation 1: Presentation imports Infrastructure

```typescript
// ❌ WRONG
// src/presentation/UserController.ts
import { InMemoryUserRepository } from '../infrastructure/InMemoryUserRepository'

export class UserController {
  constructor() {
    this.repository = new InMemoryUserRepository()
  }
}
```

**Fix**: Use dependency injection

```typescript
// ✅ CORRECT
// src/presentation/UserController.ts
import { GetUsers } from '../application/GetUsers'

export class UserController {
  constructor(private getUsers: GetUsers) {}
}

// Wiring happens in DI layer:
// src/di/container.ts
const repository = new InMemoryUserRepository()
const getUsers = new GetUsers(repository)
const controller = new UserController(getUsers)
```

### Violation 2: Application imports Infrastructure

```typescript
// ❌ WRONG
// src/application/GetUsers.ts
import { InMemoryUserRepository } from '../infrastructure/InMemoryUserRepository'

export class GetUsers {
  private repository = new InMemoryUserRepository()
}
```

**Fix**: Use interface + dependency injection

```typescript
// ✅ CORRECT
// src/application/GetUsers.ts
import { UserRepository } from '../domain/User'

export class GetUsers {
  constructor(private repository: UserRepository) {}
}
```

### Violation 3: Domain imports anything

```typescript
// ❌ WRONG
// src/domain/User.ts
import { GetUsers } from '../application/GetUsers'

export interface User {
  useCase: GetUsers // Wrong!
}
```

**Fix**: Keep domain pure

```typescript
// ✅ CORRECT
// src/domain/User.ts
export interface User {
  id: string
  name: string
  email: string
}

// No imports from other layers
```

---

## Tools for Validation

### Manual Validation (what this playbook does)
- Grep for imports
- Check each layer manually
- Report violations

### Automated Tools (optional)
- `dependency-cruiser` - NPM package for dependency validation
- `madge` - Circular dependency detection
- Custom ESLint rules

---

## Integration with Commit Workflow

This playbook is called by `.workflow/playbooks/commit.md`:

```
Commit Workflow
  → Step 2.3: Run Architecture Validator
    → Execute: architecture-check.md
    → If fails: Block commit
    → If passes: Continue
```

---

## Checklist for AI Assistants

- [ ] Checked Domain layer (no dependencies)
- [ ] Checked Application layer (domain only)
- [ ] Checked Infrastructure layer (app + domain only)
- [ ] Checked Presentation layer (app + domain only, NOT infra)
- [ ] Generated comprehensive report
- [ ] Provided fixes for each violation
- [ ] Returned correct exit code (0 = pass, 1 = fail)

---

## Notes

- **Presentation → Infrastructure violation is most common**
- Always use interfaces + dependency injection
- DI layer is allowed to wire everything
- Focus on import statements (they reveal dependencies)
- Circular dependencies are also violations

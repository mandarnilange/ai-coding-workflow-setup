# Project Instructions for Claude Code

## Workflow System

This project uses a **generic markdown playbook system** in `.workflow/`.

All workflows are documented in playbooks that work with any AI assistant.

---

## For ANY Implementation Work

Read and execute: **`.workflow/playbooks/coordinator.md`**

The coordinator will detect intent and route you to the appropriate workflow.

---

## Quick Reference

| User Request | Playbook to Execute |
|--------------|---------------------|
| "implement X" | `.workflow/playbooks/coordinator.md` |
| "add feature Y" | `.workflow/playbooks/coordinator.md` |
| "fix bug Z" | `.workflow/playbooks/coordinator.md` |
| "refactor W" | `.workflow/playbooks/coordinator.md` |
| "commit changes" | `.workflow/playbooks/commit.md` |

---

## Playbook System

All playbooks are in `.workflow/playbooks/`:

- **coordinator.md** - Master router (detects intent, routes to appropriate workflow)
- **feature.md** - Feature implementation workflow with TDD
- **bugfix.md** - Bug fix workflow with TDD
- **commit.md** - Pre-commit validation and git commit
- **tdd.md** - Test-Driven Development cycle (Red-Green-Refactor)
- **architecture-check.md** - Clean Architecture validation

**Read `.workflow/README.md` for complete documentation.**

---

## Project Context

**Tech Stack**:
- Language: TypeScript (strict mode)
- Framework: Express.js
- Testing: Jest with ts-jest

**Architecture**: Clean Architecture (Uncle Bob's principles)
- Domain → Application → Infrastructure → Presentation → DI

**Quality Standards** (Non-Negotiable):
- 100% test coverage (statements, branches, functions, lines)
- Zero architecture violations
- Zero TypeScript errors
- TDD required (tests before code, always)

---

## Code Quality Standards

### TypeScript
- Strict mode enabled
- Explicit return types for public APIs
- No `any` types (use `unknown` with type guards)

### Testing
- Jest with ts-jest
- Test structure: Arrange-Act-Assert (AAA)
- Test files: `tests/{layer}/{Component}.test.ts`
- Coverage: 100% (all metrics)
- Mock external dependencies

### Naming Conventions
- Classes: PascalCase (`UserController`, `GetUsers`)
- Files: PascalCase for classes (`User.ts`)
- Interfaces: PascalCase, no `I` prefix (`UserRepository`)
- Use cases: Verb-noun pattern (`CreateUser`, `GetUsers`)
- Test descriptions: "should [expected behavior] when [condition]"

---

## Architecture Rules

**Dependency Rule** (dependencies point inward only):
- Domain → Nothing (pure TypeScript)
- Application → Domain only
- Infrastructure → Application + Domain
- Presentation → Application + Domain (never Infrastructure directly)
- DI Container → All layers (wires everything together)

---

## Git Commit Standards

**Format**:
```
<type>: <subject>

<optional body>
```

**Types**: feat, fix, refactor, test, docs, chore

**Rules**:
- Subject: imperative mood, lowercase, no period, <50 chars
- Body: explain WHY (not WHAT), optional
- **No Claude-specific comments** (from user's global instructions)
- **No co-author attribution** (from user's global instructions)

---

## Common Commands

```bash
npm run dev              # Start dev server
npm run build            # Build TypeScript
npm test                 # Run tests
npm run test:coverage    # Coverage report
npm run lint             # Run linter
```

---

## Important Notes

1. **Always use playbooks** - Don't manually orchestrate workflows
2. **TDD is mandatory** - Tests before code, no exceptions
3. **100% coverage required** - No compromises
4. **Architecture compliance** - Validated before every commit
5. **Task tracking** - .spec/ files must be updated

---

## Examples

### Example 1: User wants to add a feature
```
User: "implement health check endpoint"

Claude:
1. Read .workflow/playbooks/coordinator.md
2. Coordinator detects intent: FEATURE
3. Routes to .workflow/playbooks/feature.md
4. Follow feature.md step-by-step
5. Report completion
```

### Example 2: User wants to commit
```
User: "commit these changes"

Claude:
1. Read .workflow/playbooks/commit.md
2. Follow commit.md step-by-step:
   - Update .spec/ files
   - Run 3 validators in parallel
   - Create git commit
   - Report summary
```

### Example 3: User reports a bug
```
User: "fix crash when email is null"

Claude:
1. Read .workflow/playbooks/coordinator.md
2. Coordinator detects intent: BUGFIX
3. Routes to .workflow/playbooks/bugfix.md
4. Follow bugfix.md step-by-step
5. Report completion
```

---

## For More Information

See complete documentation:
- `.workflow/README.md` - Overview and philosophy
- `.workflow/config.yml` - Project configuration
- `.workflow/playbooks/*.md` - All workflow playbooks
- `.workflow/templates/*.md` - Templates for .spec/ files

The old detailed CLAUDE.md has been backed up to `CLAUDE.md.backup`.

---

**That's it. The playbooks contain all workflow logic. Just read and follow them.**

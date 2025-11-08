# AI Agent Instructions

**Universal instructions for ANY AI assistant (ChatGPT, Gemini, Codex, Claude, etc.)**

---

## Workflow System

This project uses a **generic markdown playbook system** in `.workflow/`.

All workflows are tool-agnostic and work with any AI assistant or manual execution.

---

## Getting Started

### For ANY Implementation Work

**Read and follow**: `.workflow/playbooks/coordinator.md`

The coordinator will:
1. Detect your intent (feature, bug fix, refactor, commit)
2. Route you to the appropriate workflow playbook
3. Guide you step-by-step through the process

---

## ⚠️ CRITICAL: User Visibility Requirements ⚠️

**MANDATORY for ALL AI assistants**:

Before executing ANY playbook, read: **`.workflow/playbooks/reporting-guidelines.md`**

### THIS IS NOT OPTIONAL

**RULE**: Every action you take MUST be announced to the user BEFORE you take it.

**Silent execution = FAILED workflow.**

If you execute code, create files, run tests, or make ANY change without first announcing it, you have FAILED.

### Why This Matters

Users MUST see what you're doing in real-time. Silent execution is unacceptable.

**You MUST announce BEFORE doing each action**:
- 🎯 Which workflow/playbook you're executing
- 🔢 Which step you're on (Step 1, Step 2, etc.)
- 🔴 TDD phases (RED → GREEN → REFACTOR)
- ✅ Validation results (tests, linting, architecture)
- 📊 Progress updates throughout execution

**Format**: When playbook says **"Report to user:"** → Output that message to user IMMEDIATELY

**Example of GOOD reporting**:
```
🎯 Feature Workflow

Executing: .workflow/playbooks/feature.md

## Step 1: Initialize Task Tracking
Creating .spec/feature-xyz.md...
✅ Task tracking initialized

## Step 2: TDD Implementation
🔴 RED: Writing failing test...
🟢 GREEN: Implementing feature...
✅ All tests passing

## Step 3: Validation
Running 3 validators in parallel...
✅ All validators passed
```

**Example of BAD reporting** (silent execution):
```
[AI silently creates files, writes code, runs tests]
AI: "Done. Commit abc1234"
```

**Enforcement**: Every playbook references reporting-guidelines.md and includes "Report to user" blocks at each step.

---

## 🤖 AI-Specific Guidance

### For Google Gemini

**Issue**: Gemini sometimes executes actions without announcing them first.

**Solution**: Follow these rules strictly:

1. **Before EVERY file operation** (Read, Write, Edit):
   - Output: "Reading {file}" or "Writing {file}" or "Editing {file}"
   - THEN execute the operation

2. **Before EVERY command** (bash, npm, git):
   - Output: "Running: {command}"
   - THEN execute the command

3. **Before EVERY step** in playbook:
   - Output: "## Step {number}: {name}"
   - THEN execute the step

4. **After EVERY step** in playbook:
   - Output: "✅ Step {number} Complete"
   - THEN continue to next step

**Self-check question**: "Did I announce this action to the user BEFORE doing it?"
- If NO → STOP and announce it first
- If YES → Proceed

**Pattern to follow**:
```
ANNOUNCE → EXECUTE → REPORT RESULT → ANNOUNCE NEXT → EXECUTE → REPORT RESULT → ...
```

**NOT**:
```
EXECUTE → EXECUTE → EXECUTE → "Done"  ❌ WRONG
```

### For ChatGPT / GPT-4

Follow reporting-guidelines.md exactly. When you see "Report to user:", output that message.

### For Codex

**Issue**: Codex may pause after each report waiting for confirmation.

**Solution**: After reporting, IMMEDIATELY continue to next action. Do NOT wait for user input.

Pattern:
```
Report → Continue → Report → Continue → Report → Continue
```

NOT:
```
Report → Wait → Report → Wait  ❌ WRONG
```

### For Claude Code

Claude Code has native support for these workflows. Follow playbooks as written.

### For Cursor / Copilot

These tools work in IDE context. Suggest commands to user when needed, but always announce what you're doing.

---

## Quick Reference

| User Request | Playbook to Read |
|--------------|------------------|
| "implement X", "add Y", "create Z" | `.workflow/playbooks/coordinator.md` |
| "fix bug X", "error in Y" | `.workflow/playbooks/coordinator.md` |
| "refactor X", "clean up Y" | `.workflow/playbooks/coordinator.md` |
| "commit", "save changes" | `.workflow/playbooks/commit.md` |

---

## Available Playbooks

Located in `.workflow/playbooks/`:

1. **coordinator.md** - Master router (start here for implementation work)
2. **feature.md** - Feature implementation with TDD
3. **bugfix.md** - Bug fix workflow with TDD
4. **commit.md** - Pre-commit validation and git commit
5. **tdd.md** - Test-Driven Development cycle (Red-Green-Refactor)
6. **architecture-check.md** - Clean Architecture validation

**Complete documentation**: `.workflow/README.md`

---

## Project Context

### Tech Stack
- **Language**: TypeScript (strict mode)
- **Framework**: Express.js
- **Testing**: Jest with ts-jest
- **Architecture**: Clean Architecture (Uncle Bob's principles)

### Architecture Layers
```
Domain → Application → Infrastructure → Presentation → DI
```

**Dependency Rule**: Dependencies point INWARD only (toward Domain)

### Quality Standards (Non-Negotiable)
- ✅ **100% test coverage** (statements, branches, functions, lines)
- ✅ **Zero architecture violations**
- ✅ **Zero TypeScript errors**
- ✅ **TDD required** (tests before code, always)

---

## Code Quality Standards

### TypeScript
- Strict mode enabled
- Explicit return types for public APIs
- No `any` types (use `unknown` with type guards)

### Testing
- **Framework**: Jest with ts-jest
- **Structure**: Arrange-Act-Assert (AAA)
- **Location**: `tests/{layer}/{Component}.test.ts`
- **Coverage**: 100% (all metrics)
- **Mocking**: Mock all external dependencies

### Naming Conventions
- **Classes**: PascalCase (`UserController`, `GetUsers`)
- **Files**: PascalCase for classes (`User.ts`)
- **Interfaces**: PascalCase, no `I` prefix (`UserRepository`)
- **Use Cases**: Verb-noun pattern (`CreateUser`, `GetUsers`, `DeleteUser`)
- **Tests**: "should [expected behavior] when [condition]"

---

## Architecture Rules

### Dependency Rule (Clean Architecture)

**Allowed Dependencies**:
- **Domain** → Nothing (pure TypeScript, no imports)
- **Application** → Domain only
- **Infrastructure** → Application + Domain
- **Presentation** → Application + Domain (NEVER Infrastructure directly)
- **DI Container** → All layers (wires everything together)

**CRITICAL**: Presentation layer must NEVER import from Infrastructure. Use dependency injection instead.

---

## Git Commit Standards

### Format
```
<type>: <subject>

<optional body>
```

### Types
- `feat` - New feature
- `fix` - Bug fix
- `refactor` - Code refactoring
- `test` - Adding/updating tests
- `docs` - Documentation changes
- `chore` - Maintenance tasks

### Rules
- Subject: imperative mood, lowercase, no period, <50 chars
- Body: explain WHY (not WHAT), optional
- **No AI-specific comments** (e.g., "Co-Authored-By: AI")
- **No emoji** (unless user explicitly requested)

---

## Common Commands

```bash
npm run dev              # Start dev server
npm run build            # Build TypeScript
npm test                 # Run tests
npm run test:coverage    # Coverage report
```

---

## Workflow Examples

### Example 1: Implementing a Feature

```
User: "implement a /ping endpoint that returns {pong: true}"

AI Assistant:
1. Read .workflow/playbooks/coordinator.md
2. Coordinator detects intent: FEATURE
3. Routes to .workflow/playbooks/feature.md
4. Follow feature.md step-by-step:
   - Initialize task tracking (.spec/ file)
   - Explore existing code
   - Follow TDD cycle (test first, then implement)
   - Validate (tests, architecture, linting)
   - Commit using commit.md playbook
5. Report completion to user
```

### Example 2: Fixing a Bug

```
User: "fix: when email is null, the app crashes"

AI Assistant:
1. Read .workflow/playbooks/coordinator.md
2. Coordinator detects intent: BUGFIX
3. Routes to .workflow/playbooks/bugfix.md
4. Follow bugfix.md step-by-step:
   - Initialize bug tracking (.spec/ file)
   - Investigate and find root cause
   - Write failing test that reproduces bug
   - Fix the bug (minimal change)
   - Validate (all tests pass)
   - Commit using commit.md playbook
5. Report completion to user
```

### Example 3: Committing Changes

```
User: "commit these changes"

AI Assistant:
1. Read .workflow/playbooks/commit.md
2. Follow commit.md step-by-step:
   - Update .spec/ files with progress
   - Run 3 validators in parallel:
     * Test suite (100% coverage required)
     * Architecture validator
     * Linting/TypeScript check
   - Create git commit
   - Report summary to user
```

---

## Important Notes

### For AI Assistants

1. **Always use playbooks** - Don't manually orchestrate workflows
2. **Follow TDD strictly** - Tests MUST be written before implementation
3. **Never skip validation** - All three validators must pass before commit
4. **Update .spec/ files** - Task tracking is mandatory
5. **Respect architecture** - Follow Clean Architecture dependency rules

### TDD is Mandatory

**Red → Green → Refactor**:
1. Write failing test FIRST
2. Write minimal code to pass test
3. Refactor (optional)
4. Repeat

**Never write implementation before writing the test.**

### Task Tracking

All work must be tracked in `.spec/` files:
- Features: `.spec/feature-{name}.md`
- Bugs: `.spec/fix-{name}.md`
- Refactoring: `.spec/refactor-{name}.md`
- Overall status: `.spec/overall-status.md`

Templates available in `.workflow/templates/`

---

## AI-Specific Instructions

### For ChatGPT
- Read playbooks as markdown files
- Follow step-by-step instructions
- Report results to user
- Cannot execute commands (suggest user runs them)

### For GitHub Copilot
- Read playbooks for context
- Generate code following TDD
- Suggest test cases first
- Respect architecture layers

### For Cursor AI
- Read playbooks and execute workflows
- Use integrated terminal for commands
- Follow TDD cycle strictly
- Auto-run validators

### For Gemini (Google AI)
- Read playbooks from `.workflow/playbooks/`
- Follow sequential steps
- Report progress to user
- Suggest commands if cannot execute

### For Codex (OpenAI)
- Parse playbook markdown
- Generate test code first (TDD)
- Generate implementation after tests pass
- Follow architecture constraints

### For Claude Code
- See `CLAUDE.md` for Claude-specific optimizations
- Uses same playbooks but with tool integrations
- Can execute commands directly

---

## Configuration

### Project Configuration
See `.workflow/config.yml` for:
- Quality standards
- Test commands
- Architecture rules
- Validation requirements

### Playbook Templates
See `.workflow/templates/` for:
- Feature task template
- Bug fix task template
- Overall status template

---

## Validation Checklist

Before committing, ALL must pass:

- [ ] **Tests**: 100% coverage, all passing
- [ ] **Architecture**: Zero violations
- [ ] **TypeScript**: Zero errors
- [ ] **.spec/ files**: Updated and committed

---

## Getting Help

1. **Workflow unclear?** → Read `.workflow/README.md`
2. **Playbook confusing?** → Read specific playbook in `.workflow/playbooks/`
3. **Architecture questions?** → Read `.workflow/playbooks/architecture-check.md`
4. **TDD questions?** → Read `.workflow/playbooks/tdd.md`

---

## Summary

**This project enforces quality through automated workflows:**

✅ Test-Driven Development (TDD)
✅ Clean Architecture compliance
✅ 100% test coverage
✅ Comprehensive task tracking
✅ Validated commits only

**All workflows are in `.workflow/playbooks/` - just read and follow them!**

---

## For Manual Execution (Humans)

Same playbooks work for developers:
1. Read the appropriate playbook
2. Follow the steps manually
3. Run the commands yourself
4. Check off each step

The playbooks are human-readable and can be followed without any AI assistance.

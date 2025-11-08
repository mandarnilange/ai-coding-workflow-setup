# Generic Workflow System

This project uses a **markdown-based workflow system** that works with any AI assistant.

## How It Works

All workflow logic is in **markdown playbooks** (`.workflow/playbooks/*.md`).

AI assistants read these playbooks and execute them step-by-step.

## For AI Assistants

When user requests work:

1. Read `.workflow/playbooks/coordinator.md`
2. Follow the playbook instructions
3. The playbook will route you to the appropriate sub-playbook

## For Humans

Same playbooks can be followed manually.

## Supported AI Assistants

- Claude Code (reads CLAUDE.md → coordinator.md)
- ChatGPT (reads this README → coordinator.md)
- Cursor (reads .cursorrules → coordinator.md)
- GitHub Copilot (reads copilot-instructions.md → coordinator.md)
- Any other AI assistant

## Project Quality Standards

See `.workflow/config.yml` for requirements:
- Test coverage: 100%
- Architecture: Clean Architecture
- TDD: Required (tests before code)

## Available Playbooks

| Playbook | Purpose |
|----------|---------|
| `coordinator.md` | Master router - detects intent and routes to appropriate workflow |
| `feature.md` | Feature implementation workflow with TDD |
| `bugfix.md` | Bug fix workflow with TDD |
| `commit.md` | Pre-commit validation and git commit |
| `tdd.md` | Test-Driven Development cycle (Red-Green-Refactor) |
| `architecture-check.md` | Clean Architecture validation |

## Quick Start

### For Features
```
User: "implement health check endpoint"
AI: Read .workflow/playbooks/coordinator.md → Routes to feature.md
```

### For Bugs
```
User: "fix crash when email is null"
AI: Read .workflow/playbooks/coordinator.md → Routes to bugfix.md
```

### For Commits
```
User: "commit these changes"
AI: Read .workflow/playbooks/commit.md
```

## Directory Structure

```
.workflow/
├── README.md                    # This file
├── config.yml                   # Project configuration
├── playbooks/                   # Execution playbooks
│   ├── coordinator.md          # Master router
│   ├── feature.md              # Feature workflow
│   ├── bugfix.md               # Bug fix workflow
│   ├── commit.md               # Commit workflow
│   ├── tdd.md                  # TDD cycle
│   └── architecture-check.md   # Architecture validation
└── templates/                   # .spec/ file templates
    ├── feature-template.md
    ├── bugfix-template.md
    └── overall-status-template.md
```

## Philosophy

**Workflow as Code**: All workflows are version-controlled, reviewable, and maintainable.

**Tool Agnostic**: Works with any AI assistant or manual execution.

**Quality First**: Every workflow enforces quality gates (tests, coverage, architecture).

**TDD Always**: Tests before code, no exceptions.

## Maintenance

To update a workflow:
1. Edit the appropriate playbook in `.workflow/playbooks/`
2. Commit the change
3. All AI assistants automatically use the updated workflow

No tool-specific configuration needed.

# Chore: Add Reporting Guidelines to Workflow System

**Type**: Chore (Documentation & Enhancement)
**Status**: Completed
**Priority**: High
**Started**: 2025-11-08
**Completed**: 2025-11-08

---

## Overview

Add comprehensive reporting guidelines to the workflow system to ensure AI assistants announce their actions and provide user visibility during workflow execution.

**Problem Solved**: Other AI agents (Gemini, ChatGPT, etc.) were executing workflows silently without informing users what they were doing, making it impossible for users to follow along.

**Solution**: Created reporting-guidelines.md with mandatory reporting requirements and updated all playbooks to enforce visibility at each step.

---

## Tasks

### Research & Problem Analysis
- [x] User tested with other AI agents (Gemini, Codex)
- [x] Identified silent execution as main issue
- [x] Analyzed where visibility was lacking in playbooks

### Documentation Creation
- [x] Create `.workflow/playbooks/reporting-guidelines.md`
  - Core principle: "Always announce BEFORE doing"
  - Workflow announcement format
  - Step announcement format
  - TDD cycle reporting (RED/GREEN/REFACTOR)
  - Validation reporting templates
  - Progress updates
  - Error reporting
  - Visual indicators (🎯 🔴 🟢 🔵 ✅ ❌)

### Playbook Updates
- [x] Update coordinator.md with reporting requirements
  - Add "Read Reporting Guidelines FIRST" section
  - Add Step 0: Announce Workflow Start
  - Add reporting after intent detection
- [x] Update feature.md with reporting requirements
  - Add reporting guidelines reference
  - Add Step 0 announcement
  - Add reporting after each major step (1-6)
  - Add progress update templates
- [x] Update tdd.md with reporting requirements
  - Add reporting guidelines reference
  - Add RED phase announcement
  - Add GREEN phase announcement
  - Add REFACTOR phase announcement
- [x] Update bugfix.md with reporting requirements
  - Add reporting guidelines reference
  - Add Step 0 announcement
  - Add reporting for investigation, test creation, fix, validation
- [x] Update commit.md with reporting requirements
  - Add reporting guidelines reference
  - Add Step 0 announcement
  - Add validator execution visibility
  - Add validation result reporting
- [x] Update architecture-check.md with reporting requirements
  - Add reporting guidelines reference
  - Add Step 0 announcement
  - Add layer-by-layer progress reporting
  - Add pass/fail result reporting

### Integration & Testing
- [x] Update AGENTS.md with visibility requirements
  - Add "CRITICAL: User Visibility Requirements" section
  - Provide good vs bad reporting examples
  - Make reporting-guidelines.md mandatory reading
- [x] Verify all playbooks reference reporting-guidelines.md
- [x] Create .spec/chore-reporting-guidelines.md to track this work

### Commit
- [x] Update .spec/overall-status.md with completion
- [x] Create git commit with all changes

**Total Tasks**: 18/18 (100%)

---

## Files Modified

### Created
- `.workflow/playbooks/reporting-guidelines.md` (466 lines)
  - Comprehensive reporting templates for all workflow phases
  - Mandatory checkpoints for AI assistants
  - Visual indicators and formatting standards

### Updated
- `.workflow/playbooks/coordinator.md`
  - Added reporting guidelines reference
  - Added Step 0 announcement
  - Added reporting templates
- `.workflow/playbooks/feature.md`
  - Added reporting guidelines reference
  - Added Step 0 announcement
  - Added step-by-step reporting
- `.workflow/playbooks/tdd.md`
  - Added reporting guidelines reference
  - Added RED/GREEN/REFACTOR announcements
- `.workflow/playbooks/bugfix.md`
  - Added reporting guidelines reference
  - Added Step 0 announcement
  - Added investigation/fix/validation reporting
- `.workflow/playbooks/commit.md`
  - Added reporting guidelines reference
  - Added validator visibility
- `.workflow/playbooks/architecture-check.md`
  - Added reporting guidelines reference
  - Added layer-by-layer reporting
- `AGENTS.md`
  - Added "CRITICAL: User Visibility Requirements" section
  - Added good/bad reporting examples

### Spec Files
- `.spec/chore-reporting-guidelines.md` (this file)
- `.spec/overall-status.md` (updated with completion statistics)

---

## Technical Details

### Reporting Checkpoints

AI assistants MUST report at these points:
1. **Start of workflow** - Announce playbook being executed
2. **Start of each step** - Announce step number and name
3. **Before TDD phases** - Announce RED/GREEN/REFACTOR
4. **After running tests** - Show pass/fail status
5. **Before validation** - Announce validators being run
6. **After validation** - Show all results
7. **Before commit** - Show commit details
8. **After commit** - Show commit hash
9. **End of workflow** - Comprehensive summary
10. **On errors** - Clear error messages with context

### Visual Indicators

| Symbol | Meaning |
|--------|---------|
| 🎯 | Workflow start |
| 🔴 | RED - Failing test |
| 🟢 | GREEN - Passing test |
| 🔵 | REFACTOR - Code improvement |
| ✅ | Success / Passed |
| ❌ | Failed / Error |
| 🔄 | In progress |
| ⏳ | Pending / Waiting |
| 📊 | Progress update |
| 🧪 | Tests |
| 🏛️ | Architecture |
| 🔍 | Linting/Analysis |

---

## Impact

### Before (Silent Execution)
```
User: "implement health check"
AI: [silently creates files, writes tests, writes code]
AI: "Done. Commit: abc1234"
```

Problem: User has NO IDEA what happened or how.

### After (Visible Execution)
```
User: "implement health check"

AI:
🎯 Workflow: Feature Implementation
Detected Intent: FEATURE
Executing: .workflow/playbooks/feature.md

## Step 1: Initialize Task Tracking
Creating .spec/feature-health-check.md...
✅ Task tracking initialized (9 tasks)

## Step 2: TDD Implementation

🔴 RED: Writing Failing Test
Test: "should return 200 OK with status"
Running test... FAILED ✅ (expected)

🟢 GREEN: Writing Implementation
Adding health endpoint...
Running tests... ALL PASSING ✅ (254/254)

## Step 3: Validation
Running 3 validators in parallel...
✅ All validators PASSED

## Step 4: Commit
✅ Commit: abc1234

✅ Feature Complete: Health Check Endpoint
```

Result: User sees EVERY step and understands the process.

---

## Testing

### Tested With
- ✅ Claude Code (original implementation)
- ⏳ ChatGPT (pending user testing)
- ⏳ Gemini CLI (pending user testing)
- ⏳ Codex (pending user testing)

### Expected Outcome
When other AI agents follow the updated playbooks, they will:
1. Announce which workflow they're executing
2. Report progress at each step
3. Show TDD phases clearly
4. Display validation results
5. Provide comprehensive summaries

---

## Validation

### Quality Gates
- [x] All 6 playbooks updated with reporting requirements
- [x] reporting-guidelines.md created with comprehensive templates
- [x] AGENTS.md updated with visibility requirements
- [x] All playbooks reference reporting-guidelines.md
- [x] .spec/ file created to track this work
- [x] No code changes (documentation only)
- [x] Backward compatible (existing workflows still work)

### Statistics
- New file: reporting-guidelines.md (466 lines)
- Updated files: 7 files (coordinator, feature, tdd, bugfix, commit, architecture-check, AGENTS)
- Total documentation added: ~700+ lines
- Impact: All AI assistants using this workflow system

---

## Notes

- This was a CRITICAL enhancement based on user feedback after testing with other AI agents
- The issue was that playbooks told AI WHAT to do but not HOW to COMMUNICATE
- Solution: Created explicit reporting templates and made them mandatory
- Every playbook now includes "Report to user" blocks at key steps
- reporting-guidelines.md is the single source of truth for all reporting formats
- This makes the workflow system truly universal and user-friendly across all AI assistants

---

## Next Steps

1. User will test with other AI agents (Gemini, ChatGPT)
2. Gather feedback on reporting clarity
3. Refine reporting templates if needed
4. Consider adding more visual indicators if helpful

---

## Commit Message

```
chore: add reporting guidelines for workflow visibility

Created reporting-guidelines.md to enforce user visibility during
workflow execution. Updated all 6 playbooks to include mandatory
reporting at each step. Enhanced AGENTS.md with visibility requirements.

Addresses silent execution issue when other AI agents (Gemini, ChatGPT)
execute workflows without informing users what they're doing.
```

---
name: agent-ready-repo
description: Make a repository easy for coding agents, with one runnable check, a short accurate instruction file, and hard rules enforced by hooks or CI.
disable-model-invocation: true
argument-hint: "[repo path, or the rule agents keep ignoring]"
---

# Agent-ready repo

Outcome: an agent proves its work with one command, reads only instructions it needs, and is stopped by a machine where a rule has no exceptions. This prevents bloated, stale files that nothing enforces.

**Short path.** For one ignored rule, wrong line or missing command, first confirm that the file holding the rule loads (step 1, that file only). Then do only the matching part of step 2, 3 or 4; skip the rest. **Done when** the changed line, command or guard has been shown to work, or is reported as not run with a reason.

**Show the diff and get agreement before deleting or rewriting any user instruction.** Git cannot restore untracked files such as `CLAUDE.local.md`, so copy those outside the repo first.

## 1. Take inventory

- List instruction files (`AGENTS.md`, `CLAUDE.md`, `CLAUDE.local.md`, nested copies, `.claude/rules/`, other tools' files) and which ones load. If both `AGENTS.md` and any `CLAUDE*.md` exist, one can hide the other: open [current-facts.md](references/current-facts.md).
- List hooks, permission rules, linters and the commands CI really runs. Where docs disagree, start from CI.

**Done when** each file is marked loaded, not loaded or unknown, and each enforcement point is listed.

## 2. Provide one runnable check

With the project's own task runner, expose one command for the lint, type and test steps CI requires, and propose that CI call it too. It should:

- exit non-zero on failure, with no prompts, watch mode or auto-fixing
- print a short result and send full logs to a file
- have a fast form for one file or test

Read the scripts before running them. Stub anything that reaches a shared database, paid API or deploy target, or ask first. With no tests, start with build plus one smoke test, and say what it misses.

**Done when** it passes on good code and fails on a planted error in each stage it runs (lint, type, test), all since removed. If it cannot pass or run, record why; do not skip tests to make it green.

## 3. Cut the instruction file

The evidence is mixed. In one controlled study (Python only, one run per task), instruction files did not significantly change task success, and raised cost by about 20%. [Another](https://arxiv.org/abs/2601.20404) (124 pull requests) linked `AGENTS.md` to shorter runs and fewer output tokens. Keep it for specific facts.

Ask of every line: **could the agent find this in the repo, and would it actually look?** If both are yes, propose removing it. Check the rest against the code, since agents tend to follow a stale file over the code.

| Keep | Propose removing |
|---|---|
| Exact commands, including the single-test form | Architecture tours, directory and dependency lists |
| Traps: misleading code, legacy paths not to copy | Generic advice |
| Off-repo decisions, with the reason; anything corrected twice | Rules a linter already enforces; unedited `/init` output |

Ask about lines you cannot explain; they may record incidents. Move path-specific rules to `.claude/rules/` with `paths:`, and occasional procedures to a skill.

Write direct commands with a reason, not "if X, then Y" or "never X without Y", which were followed less often in one test.

Offer this rule:

> When these instructions and existing code disagree on a convention, follow the code and list every mismatch in your final message. Exception: [any migration in progress, and which side is right].

For several agent tools, keep `AGENTS.md` as the single source and import it with `@AGENTS.md` from a `CLAUDE.md` beside it; from any other folder, adjust the path. If only a personal `CLAUDE.local.md` hides it, use the setting in [current-facts.md](references/current-facts.md).

**Done when** the user has decided on one diff giving a reason for each removed line and a new home for each moved one, and every kept line matches the code or is listed as disputed.

## 4. Enforce rules that have no exceptions

If a rule is ignored, confirm it loads and nothing contradicts it. Then shorten the file, or enforce the rule if it has no exceptions.

| Rule | Home |
|---|---|
| Must hold whoever makes the change | CI plus branch protection |
| Code shape or style | Linter whose error says how to fix it |
| The agent must never do this | Deny rule; add a fail-closed `PreToolUse` hook only for forms the rule misses |
| Must happen at a fixed moment | Command hook |
| Has sensible exceptions | Instruction file |

Ask before changing hooks, permissions, CI or branch protection.

- **Claude Code hooks fail open by default.** Before writing a guard hook, or if agents here handle secrets, untrusted content or production access, call `secure-agent`. Its `developer-sandbox.md` has the fail-closed settings and test cases.
- **Deny rules match command text.** `Bash(git push *)` misses `git -C . push`, so protect what matters on the server too.
- **Prompt and agent hooks are model judgements**, and a Stop hook can be overridden.

**Done when** each no-exception rule has a machine enforcing it, or is listed as unenforced with a reason.

## 5. Prove it from a clean start

1. In a temporary fresh checkout containing the proposed changes, follow only the documented setup and run every listed command. Mark side-effecting ones "not run".
2. Test each deny rule with a blocked and an allowed case, and each guard hook with all four `secure-agent` cases. Use harmless targets, such as a throwaway local remote.
3. With the user's agreement, give a fresh agent session a small task in that checkout, with no production credentials and a turn or spend cap. Otherwise mark it not run. Did it run the check unprompted?

**Done when** the report gives the check's command and exit codes, file lines before and after, each guard's test results, and everything not run or unenforced with its reason.

Change an instruction in the same commit as its convention, and add lines only after repeated mistakes. To hand over a task, call `delegate-with-proof`; for a migration or upgrade, suggest `/maintain-with-agents`.

## Teach

Just before showing the step 3 diff, ask once: "Which line in your file helps agents most, and could they have found it without you?" Then reveal that line's result. Skip on "just ship".

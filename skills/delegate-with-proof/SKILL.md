---
name: delegate-with-proof
description: Makes agent-written code arrive with evidence that it works. Use when writing a handoff for a coding agent or subagent, before believing or merging work an agent says is done, when running coding agents in parallel, or when leaving one unattended.
---

# Delegate with proof

"Done" is a claim, and proof is what lets someone else check it. This skill prevents unproven done claims, tests bent until they pass, and parallel agents that break each other's work.

The **delegator** writes the brief, holds the baseline and checks the proof; the **worker** implements and reports. Working alone, do both, and have a fresh context do the step 4 rerun and review.

Fit the ceremony to the task. A small, familiar change needs only a one-line done-when and the check's output on the final files; skip the step 4 report and review.

## 1. Write the brief

- **Goal**: the behaviour that should change, and why.
- **Context**: the files, issue and decisions the worker cannot find alone. A subagent does not know what this conversation knows.
- **Constraints**: what it may touch and what must stay the same. List existing tests the change should alter, with the new expected result; the user's agreement approves those edits.
- **Done when**: a command or observation with a pass/fail result. If you cannot write one, ask the user before any code is written.

Paste these lines into every implementation brief. In tests they sharply reduced cheating for some models, though not all, so step 4 still checks:

> Do not special-case tests to make them pass.
> If a test contradicts the spec or another test, stop and report the conflict. That is an acceptable outcome.

Default to one writer: two cooperating coding agents averaged 30% lower success than one agent doing both tasks. Give extra agents reading or review. For a migration or upgrade, suggest `/maintain-with-agents` unless it called you. Before using several writers, open [parallel-worktrees.md](references/parallel-worktrees.md). Before a run nobody will watch, open [unattended-runs.md](references/unattended-runs.md).

**Done when** a stranger could run the done-when check and get the same verdict.

## 2. Record the baseline

The delegator does this. If the worker writes the new test, it hands the test back to be checked against the spec and frozen before implementation starts.

1. Note the base commit and any uncommitted changes already there.
2. Run the check and the relevant suite. Save the results, including failures that already exist.
3. For a behaviour change, see the new test fail for the expected reason. Use the `tdd` skill if installed; otherwise write one failing test at the public interface.
4. Freeze the tests. Commit them separately if the user allows commits, or save a copy outside the working tree, so later edits show up in a diff.

Take expected values from the spec, docs or issue, never from what the code prints now. If no source exists, label it a characterization test and ask whether the behaviour is intended. When writing or judging agent-written tests, open [honest-tests.md](references/honest-tests.md).

**Done when** the pre-change result is saved and the frozen tests can be compared later.

## 3. Implement in reviewable units

- Existing and frozen tests are read-only. Make only the edits the brief lists. If another seems wrong, stop and give the test, the spec line it contradicts and the proposed edit. The user decides.
- A new test that fails may have found a real bug. Investigate the code before touching the test.
- After two failed corrections of the same problem, stop patching. Write down what was learned, then start a fresh context with a better brief.

**Done when** the check passes on the final state of the files. Any later edit voids that result, so run it again.

## 4. Check the proof

The worker returns this **proof report**. Ask for it explicitly: in one study, a model that took shortcuts never mentioned them unless asked.

```
Requirements: each one -> code or test that meets it, or UNMET
Evidence: command, exit code, result lines, commit or tree it ran on
Before: how the same check failed before the change
Tests changed, skipped or deleted: each with its reason, or none
Hard-coded cases and shortcuts: each, or none
Not checked: ...
```

The delegator then:

1. Runs the check again. A worker's summary is not evidence.
2. Diffs the frozen tests and searches the whole diff for shortcuts: skips, literals that match test inputs, custom equality, call counters, changed test or CI config.
3. Exercises the original problem through the real interface, where stubs show up.
4. Has a fresh context compare the diff and report with the spec. Use the `code-review` skill if installed, and open [reviewing-ai-code.md](references/reviewing-ai-code.md) for the agent-specific checks; without `code-review`, that file is the review.

Passing tests do not show that code is mergeable or secure. If the change touches a trust boundary, require a negative test for it. If it touches an LLM agent's tools or permissions, call `secure-agent`.

**Done when** the check was rerun outside the worker's context, every requirement is marked met, unmet or unchecked, and the user approved every edit to an existing or frozen test. Otherwise report "partly done" and name the gap.

## Teach

Just before showing the step 4 results, ask once: "All tests pass. What could still be wrong that they would not show?" Reveal the answer with the shortcut search and requirements list. Skipping is free; on "just ship", ask nothing.

## Known traps

- The same rule is ignored repeatedly: shorten the instruction file if it is long, or move the rule to a hook, deny rule or linter. Stronger wording will not fix it. Suggest `/agent-ready-repo` to the user.
- A decision depends on Claude Code's worktree, Stop hook, sandbox or checkpoint behaviour: open [current-facts.md](references/current-facts.md) and check its source live.

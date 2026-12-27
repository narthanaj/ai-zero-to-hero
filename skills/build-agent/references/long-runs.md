# Long runs

Open when a run spans sessions. This covers agents you build. For an unattended coding run, call `delegate-with-proof`.

## Keep state outside the context

| State | Where |
|---|---|
| What happened | Append-only event log outside the process and the sandbox |
| Work items | Structured list, each with a check and a status that starts as failing |
| Standing rules and approvals | Constraint registry, stored verbatim |
| Decisions, failed approaches, next action | Short progress notes |
| Large results | File or store; keep only the path, URL or ID in context |

The context is a working copy rebuilt from these. Only code that has run the check may set an item to passing (judgement). The agent cannot edit or delete checks.

## Keep the context small

Call `engineer-context` to choose what stays in the window, clear old results, use compaction and prove that rules survive it. For the agent itself:

- Append the constraint registry word for word after every compaction.
- Enforce destructive-action rules in tool code, because restating a rule does not end violations.

## Resume

Each session, in order: load the log, list and notes; check the real state of the system, which may have changed; run a smoke test; repair breakage before new work; do one item; verify it through the real interface; record the result.

A crash, a planned new session and a user returning days later should share this path (judgement). Test the idle and resumed cases: a Claude Code bug in stale sessions passed code review, tests and internal use, partly because unrelated experiments masked it.

## Completion checks

Agents declare victory early and judge their own work leniently.

- Check the original objective, not only the last subtask. "All items pass" is false if the list missed a requirement.
- Prefer a code check on final state. Where only judgement will do, use a separate evaluator with the running system, criteria agreed beforehand and a hard threshold for each. Compare its verdicts with a person's. Skip it when the agent is already reliable on the task.
- Cap the evaluate-and-fix rounds. At the cap, stop and report the open items.

## Prune the harness

Beside each part (reset, evaluator, planner, reminder), record the model weakness it covers. At each model upgrade, remove one part at a time and rerun the evals. Delete any whose removal costs nothing.

## Tests

1. If the context is ever shortened, run the survival test from `engineer-context`.
2. Kill the process and, separately, the sandbox. A fresh process finds the next item from stored state alone.

**Done when** both pass, or each one skipped has a reason.

## Sources

- https://arxiv.org/html/2608.11242v2
- https://arxiv.org/abs/2606.22528
- https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- https://www.anthropic.com/engineering/harness-design-long-running-apps
- https://www.anthropic.com/engineering/managed-agents
- https://www.anthropic.com/engineering/april-23-postmortem
- https://raw.githubusercontent.com/cmu-agents/assignment-1/main/ASSIGNMENT.md
- https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus
- https://arxiv.org/html/2503.13657v3

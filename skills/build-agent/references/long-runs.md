# Long runs

Open when a run spans sessions, or its context will approach the window. This covers agents you build. For an unattended coding run, call `delegate-with-proof`.

## Keep state outside the context

| State | Where |
|---|---|
| What happened | Append-only event log outside the process and the sandbox |
| Work items | Structured list, each with a check and a status that starts as failing |
| Standing rules and approvals | Constraint registry, stored verbatim |
| Decisions, failed approaches, next action | Short progress notes |
| Large results | File or store; keep only the path, URL or ID in context |

The context is a working copy rebuilt from these. Only code that has run the check may set an item to passing (judgement). The agent cannot edit or delete checks.

## Shrink the context in this order

1. **Bound tool output** at the source.
2. **Clear old tool results**, leaving a marker and the ID needed to fetch each again. In one coding-agent study this halved cost compared with leaving the context unmanaged, and matched summarising on solve rate. Clear in large batches, because each clear invalidates the prompt cache.
3. **Summarise an old prefix** only when clearing is not enough. Keep the system and task messages verbatim, plus at least the latest complete action with all its results. Never separate a tool call from its result.
4. **Send separable reading to a subagent** that returns a short result.

Use the provider's compaction before writing your own; see [current-facts.md](current-facts.md). A custom prompt may replace the default completely, so name everything to keep: objective, constraints, files and IDs, edits, results, failed approaches, open problems, next action. Tune it to lose nothing first, and to be short second.

## Rules must survive compaction

In one test, compactors kept 17% of side constraints on average. In another, policy violations went from 0% to 30% after compaction.

- When the user states a standing rule, save it to the registry. After every compaction, append the registry verbatim.
- Restating a rule reduces violations but does not end them. Enforce destructive-action rules in tool code.
- Text from tools or web pages can steer the summariser into dropping a rule. Never let that text write to the registry (judgement).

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

1. Plant facts and constraints, compact at least three times, then probe each one. Every constraint is present verbatim; every missed fact can be looked up.
2. Confirm compaction fired, the context shrank, and the task still passes compared with a run without compaction.
3. After compaction, have a scripted model attempt a forbidden action. Code refuses it.
4. Kill the process and, separately, the sandbox. A fresh process finds the next item from stored state alone.

**Done when** all four pass, or each one skipped has a reason.

## Sources

- https://arxiv.org/html/2608.11242v2
- https://arxiv.org/abs/2606.22528
- https://arxiv.org/abs/2508.21433
- https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- https://www.anthropic.com/engineering/harness-design-long-running-apps
- https://www.anthropic.com/engineering/managed-agents
- https://www.anthropic.com/engineering/april-23-postmortem
- https://raw.githubusercontent.com/cmu-agents/assignment-1/main/ASSIGNMENT.md
- https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus
- https://arxiv.org/html/2503.13657v3
- https://platform.claude.com/docs/en/build-with-claude/compaction
- https://platform.claude.com/docs/en/build-with-claude/context-editing

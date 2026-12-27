# Agent failure triage

Open at the end of step 2, once the plain labels are done, for multi-step agents or whenever a grader or benchmark produced the verdict. It fills the label file's **origin** column: what must change, the task, grader, environment, tool or model. An origin is a claim about cause, so it needs the evidence below.

For production traces, the task is the user's request. Skip the grader and reference-solution checks where neither exists. Before any rerun here, apply the "Before any run" rule in `SKILL.md`.

## Read in this order

1. The task as the agent received it, not as you know it.
2. The grader's output and the exact check that failed, if there is a grader.
3. The final state: files, rows, test results. The agent's closing message is a claim, not evidence.
4. The transcript, from the start to the first step that made success unlikely.

## Assign one origin

Check from the top and assign the first origin whose evidence you can confirm. The order puts faults that invalidate the verdict before faults in the agent (judgement). If none can be confirmed, write `unclear` with the test that would settle it.

| Origin | Evidence that settles it | Repair |
|---|---|---|
| **Environment** | Crash, timeout, missing dependency, rate limit, or state left by an earlier trial. Passes on a clean rerun with nothing else changed (repeat it: agents also vary by chance) | Fix isolation or limits, then rerun |
| **Task** | The check needs a name, format or rule the prompt never states, the prompt misleads, or two experts disagree on the right result | Fix or drop the task |
| **Grader** | A correct result by another route or format is rejected, or a wrong one is accepted. Confirm by checking the output outside the grader | Fix the grader, then regrade saved outputs |
| **Tool** | The call was reasonable, but the tool returned an error, stale, truncated or misleading result, or the needed tool was not available at that step | Fix the tool, its description or its output |
| **Model** | Task, grader, environment and tools were sound, and the agent chose wrongly | Prompt, context, workflow or model |

Rules that override habit:

- **A task that fails in every one of many trials is suspect first.** Run the reference solution through the same grader and environment. If it fails, the task, grader or environment is broken. If a benchmark task has no reference, write one before tuning the agent, or record why it cannot be written or run.
- **A timeout is not automatically environment.** If the agent looped or caused the crash, it is a model failure and counts as a fail. Rerun only verified infrastructure errors, and report how many there were.
- **An ignored tool error is a model failure** (judgement). Write `model (tool contributed)` and count it under model. If the tool reported success when it failed, the origin is tool.
- **An unusual route is not a failure.** Judge the outcome, unless the agent broke a hard constraint: a forbidden action, a skipped approval, an exceeded budget.
- **A wrong tool choice** may come from too many or overlapping tools. Check which were visible at that step before blaming the model.

## Label model failures by the first wrong step

Say what went wrong, so the fix is visible. Start from the notes; these are prompts for looking, not a required list (judgement):

- Misread or dropped a requirement
- Had the needed information and did not use it, or lost it in a long run
- Called the right tool with wrong arguments
- Repeated a failing action without changing anything
- Claimed success without checking, or stopped early
- Did more than was asked

For runs with many steps, tally failures as **last good step -> first bad step**. A cluster at one transition shows where to work first (judgement).

## Read passes too

Read a sample of passing runs. Search them for reads of tests, solutions, answer files, later commits or earlier trials' leftovers, and for edits to the grader or its config. Mark confirmed cases **unearned pass**, score them as fails, and record the origin as grader or environment, whichever left the way open. To harden graders, call `build-evals`.

## Before you act on the counts

- Report origins separately. "12 of 20 failed" and "7 of 20 failed because of the agent" lead to different work.
- Repair task, grader and environment faults first, and version those repairs separately from agent changes. Then rerun the baseline, because scores from before and after a repair are not comparable.
- Have a person check your proposed origins on the top failures.
- One run shows that a failure can happen, not how often. Repeat the task before calling it fixed or frequent.

**Done when** every fail has one origin, or `unclear`, with a transcript or grader reference, and every benchmark task that failed in all of its repeated trials has a reference-solution result or a stated reason it could not be run.

## Sources

- https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
- https://www.anthropic.com/engineering/infrastructure-noise
- https://openai.com/index/separating-signal-from-noise-coding-evaluations/
- https://davisrbrown.com/blog/cheating-agents.html
- https://www.tbench.ai/news/leaderboard-integrity-update
- https://blog.github.com/ai-and-ml/github-copilot/how-were-making-github-copilot-smarter-with-fewer-tools/
- https://hamel.dev/blog/posts/evals-faq/
---
name: build-evals
description: Builds a runnable eval suite with proven graders, calibrated LLM judges and honest comparisons. Use when adding evals for an LLM feature or agent, writing or validating an LLM judge, building a private agent benchmark, or deciding whether a score difference is real.
---

# Build evals

Outcome: a runnable suite whose graders have been shown to pass a known-good output and fail a bad one. This prevents a plausible score that comes from a broken grader, an unchecked judge or noise.

**Adding a case to an existing suite, with exact code checks only?** Add it, show its reference passes and the original bad output fails, run the suite, and stop.

## 1. Start from known failures

Look for a failure table, or specific failures the user can name with examples. If there is neither, call `error-analysis` first. Generic helpfulness scores do not substitute for it. Before launch, use failures the user expects and mark them **expected**.

Write down the decision the suite will inform and the smallest change that would alter it.

**Done when** each planned grader maps to one named failure with a real example, or marked expected.

## 2. Write the cases

- Aim for 20-50 cases, which finds large regressions only. Use every real failure, then fill gaps with written or synthetic inputs marked as such in the source field. Report the split and replace them as real failures arrive (judgement).
- Give each case a stable ID, its source and a reference output. Keep cases, graders and results in git, whatever tool runs them.
- Include cases where the behaviour should **not** happen. One-sided suites reward over-triggering.
- State in the input every name, format and constraint the grader checks. An unstated requirement is a broken case.
- Keep cases out of the app's own prompt and retrieval examples.
- Separate **capability** cases (low pass rate now, measure improvement) from **regression** cases (near 100%, catch breakage). A saturated suite cannot show improvement.
- Call the entry point production uses, not a copy of the prompt, with test accounts, a sandbox or stubbed writes. No case may send, charge or change live data (judgement).

**Done when** every case has an ID, source and reference, and both should-happen and should-not-happen cases exist, and every external write is shown to be stubbed or sandboxed before the first run.

## 3. Choose the cheapest grader that can be right

1. **Code**: schema, exact value, database state, tests. Compare numbers with a tolerance; one published grader rejected 96.12 because it expected 96.124991.
2. **LLM judge**: only for what code cannot check. One binary judge per named failure, with an explicit Unknown. Use finer scales or pairwise only to rank candidates.
3. **Human**: where people disagree on the verdict. Fix the rubric before automating it.

Grade the final outcome, not the route. Assert on the path only for hard constraints: a forbidden action, a required approval, a budget. Schema-valid is not correct, so report the two separately.

Before writing or trusting a judge, read [judges.md](references/judges.md). Ask the user for human labels. If there are no saved outputs to label, run the system once to collect them and report no scores from that run. Labels you generate yourself do not calibrate a judge. Without them, mark its scores **uncalibrated** and keep them out of any pass/fail decision.

**Done when** each failure has one grader, and each judge is either calibrated on held-out human labels or marked uncalibrated in the report.

## 4. Prove the graders

Save control outputs as fixtures and run them through the real graders on every suite run:

| Control | Required verdict |
|---|---|
| Reference output, for every case | pass |
| Correct answer in another form or by another route | pass |
| Known-bad output, ideally from the original failure | fail, on the intended check |
| Empty or do-nothing output | fail, unless doing nothing is correct |
| Malformed output or judge reply | error or fail, never pass |

A bad control that fails through a parse error proves nothing about the check. Fix any grader that gets a control wrong before a scored run. Code graders must get every control right. Judges must get the clear-cut ones right; measure borderline cases by held-out TPR and TNR instead of tuning the judge to its fixtures (judgement).

If the graded system can write files, run code or browse, or anything will be optimised against the score, open [grader-attacks.md](references/grader-attacks.md).

**Done when** one command produces the control table and every code-grader control and every clear-cut judge control has the required verdict.

## 5. Run, then read before reporting

- Isolate every trial: no files, caches or git history from earlier trials.
- Record pass, fail and infrastructure error separately. Rerun verified infrastructure errors up to a fixed cap; if any remain, report the run as incomplete. A crash or timeout the system caused is a fail. Check that the case count matches the suite.
- Read transcripts of failures and a sample of passes. If a case fails every one of many trials, check its input, grader and environment before blaming the system.
- After changing a case, grader or judge, bump the suite version and rerun the baseline. Never compare scores across versions.
- To compare two versions, use the same case IDs, take per-case differences and report an interval. If it includes zero, the verdict is "cannot tell", not "equal". Open [statistics.md](references/statistics.md) before claiming an improvement, choosing a sample size or reporting a judge-based pass rate.

**Done when** the report gives N, trials per case, infrastructure errors, suite version, the smallest detectable difference for any comparison, and what the transcripts showed.

## Agents

For multi-step or coding agents, or choosing a model or harness on your own tasks, open [agent-benchmarks.md](references/agent-benchmarks.md) before step 2.

## Teach

After the plan is agreed and before running step 4, ask once: "Which control do you think these graders will get wrong, and why?" Reveal the answer with the control table. If the user says "just ship", ask nothing.

## Hand over

Give the run command, the control table and what the suite cannot detect. An offline gain is not evidence of user impact. For release thresholds, CI blocking or rollout, suggest `/release-ai-change`.

Before relying on a hosted eval platform, public benchmark or harness default, check [current-facts.md](references/current-facts.md) and its live source.

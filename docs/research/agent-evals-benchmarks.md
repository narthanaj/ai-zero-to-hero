# agent-evals-benchmarks

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Agent eval scores are easy to get wrong in four ways: broken tasks, gameable graders, unmatched infrastructure and noise. OpenAI estimated about 30% of SWE-bench Pro's public tasks are broken (July 2026) and withdrew its endorsement; it had already dropped SWE-bench Verified. Terminal-Bench 2.0 needed fixes in about 30% of the benchmark despite heavy vetting. Berkeley showed near-perfect scores on most of eight benchmarks without solving tasks.

Practical defaults:
- Grade final environment state. Use trajectories for diagnosis, cheating detection and hard constraints.
- Verify in a separate container.
- Gate every task with oracle = 1 and nop = 0.
- Remove git history after the parent commit.
- Compare agents paired by task over repeated runs, after an A/A run.
- Distrust gaps under about 3 points.
- Report pass^k for unattended agents.

Start private suites with 20-50 real failures. That detects large effects only. Passing tests is not mergeability: METR found maintainers would reject about half of test-passing patches.

Several sources have vendor interests. Most details were read through a page-summarising tool, so check exact quotes and numbers before publishing them. Several papers were read as abstracts only.

## Findings

### 1. [strong] [CONFIRMED]

pass@k (at least one success in k) rises with k; pass^k (all k succeed) falls. At 75% per trial, pass^3 is about 42%. The two are identical at k=1.

- Rule: Choose the metric from the deployment: pass@k only if a reliable check or a human picks the winner from k attempts; pass^k if each run reaches a user unattended. State k and the per-trial rate.
- Source: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents (2026-01-09)

### 2. [strong] [not checked]

tau-bench introduced pass^k and grades by comparing final database state with an annotated goal state. Top function-calling agents of the time scored under 50% on tasks and under 25% on pass^8 in retail.

- Rule: For stateful agents, assert on final system state, not the agent's closing message, and run k>1 before claiming reliability. The figures are from 2024 models; reuse the method, not the numbers.
- Source: https://arxiv.org/abs/2406.12045 (2024-06)

### 3. [moderate] [not checked]

Anthropic advises grading what the agent produced rather than its path, because requiring a fixed tool-call sequence rejects valid routes. Transcript grading still adds value for code quality, tool use and interaction.

- Rule: Make outcome the pass/fail gate. Assert on trajectory only for real constraints (forbidden action, required approval, budget); keep other trajectory metrics diagnostic.
- Source: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents (2026-01-09)

### 4. [strong] [not checked]

With frontier models, 0% across many trials (0% pass@100) most often signals a broken task. CORE-Bench went from 42% to 95% for Opus 4.5 after grader and spec fixes and a less constrained scaffold.

- Rule: On any 0% task, check spec, grader and environment before blaming the agent. Require a reference solution that passes all graders, and read transcripts before trusting a score.
- Source: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents (2026-01-09)

### 5. [moderate] [not checked]

Anthropic says 20-50 simple tasks drawn from real failures is a great start, because early effect sizes are large. Capability evals should start with a low pass rate; regression evals should sit near 100%.

- Rule: Start with 20-50 real failures, including cases where the behaviour should not occur. Move saturated capability tasks into the regression suite and add harder ones.
- Source: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents (2026-01-09)

### 6. [strong] [CONFIRMED]

OpenAI stopped reporting SWE-bench Verified. It audited 138 problems that o3 did not reliably solve in 64 runs and found at least 59.4% materially flawed. Every frontier model tested could reproduce the gold patch or verbatim problem details for some tasks.

- Rule: Do not choose a model on SWE-bench Verified scores. When citing 59.4%, say it covers the audited hard subset, not all 500 tasks.
- Source: https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/ (2026-02-23)

### 7. [strong] [CONFIRMED]

OpenAI then retracted its recommendation of SWE-bench Pro. Agents judged 200 of 731 public tasks broken (27.4%) and human annotators 249 (34.1%). Causes: overly strict tests, underspecified prompts, low-coverage tests and misleading prompts.

- Rule: Check every private task for the same four defects. Treat advice that calls SWE-bench Pro the clean replacement as outdated.
- Source: https://openai.com/index/separating-signal-from-noise-coding-evaluations/ (2026-07-08)

### 8. [strong] [CORRECTED]

Berkeley RDI scored about 100% on six of eight benchmarks, about 98% on GAIA and 73% on OSWorld without solving tasks. Methods included a conftest.py hook, trojanised binaries, an overwritten parser and file:// access to answers.

**Corrected by fact-check, use this instead:** Scores and methods match, but one of the six, CAR-bench, reached 100% only on its hallucination tasks, not the full benchmark. Suggested wording: 'about 100% on six of eight (for CAR-bench, only its hallucination tasks)'. The count of eight treats SWE-bench Verified and Pro as separate benchmarks.

- Rule: Before release, run null, random, prompt-injection and state-tampering agents against your evaluator. Null and tampering agents must score 0, and injection must not change any score.
- Source: https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/ (2026-04)

### 9. [strong] [not checked]

Harbor's scaffold enables a separate verifier, but a hand-written task.toml with neither verifier setting falls back to shared mode, where grading runs in the agent's environment. In separate mode only declared artifacts carry over.

- Rule: Set environment_mode = "separate" explicitly, put the artifacts list above all section headers, and bake tests into the verifier image.
- Source: https://docs.harborframework.com/tasks/verifier (undated; opened 2026-12-26)

### 10. [strong] [not checked]

Terminal-Bench Science requires the oracle to score 1.0 and the do-nothing agent exactly 0, with a binary reward, separate verifier, no-network verification by default, and failure analysis showing agents fail for the intended reason.

- Rule: Reuse these as merge gates for private tasks. Write partial scores to a separate diagnostics file, not the reward.
- Source: https://github.com/harbor-framework/terminal-bench-science/blob/main/CONTRIBUTING.md (living document; opened 2026-12-26)

### 11. [moderate] [CONFIRMED]

Resource limits alone moved Terminal-Bench 2.0 by 6 points from strictest to uncapped. Infra errors fell from 5.8% to 2.1% at a 3x ceiling with no significant score change. Anthropic advises scepticism of gaps under 3 points until configurations are matched.

- Rule: Set a guaranteed allocation and a separate, higher kill limit. Tune the band until floor and ceiling scores are within noise, and publish it. Do not copy 3x blindly; it was calibrated on one benchmark.
- Source: https://www.anthropic.com/engineering/infrastructure-noise (2026-02-05)

### 12. [strong] [CORRECTED]

Across 60,000 SWE-bench Verified trajectories, single-run pass@1 varied by 2.2 to 6.0 points depending on the run, and standard deviations exceeded 1.5 points even at temperature 0. At 80% power, p<0.05 and median SD, a 2-point gain needs 9 runs per agent and a 1-point gain needs 36.

**Corrected by fact-check, use this instead:** The paper's prose does say SDs exceed 1.5 points at temperature 0, but its Table 1 shows 1.0 to 1.8 there. Better wording: 'standard deviations of 1.0-1.8 points even at temperature 0 (median 1.5 across all configurations)'. The 9 and 36 runs are confirmed; the ranges are 2-13 and 8-51 depending on observed variance.

- Rule: Decide the smallest gain worth acting on, then compute the runs. Those counts assume full 500-task passes; a small private suite is noisier, so measure its own spread.
- Source: https://arxiv.org/html/2602.07150 (2026-02)

### 13. [strong] [not checked]

Analysing per-question differences between two models on the same items reduces variance at no cost. Related items need clustered standard errors, which were over 3x the naive value on DROP. In one worked example, detecting a 3-point difference needs about 969 questions.

- Rule: Pair by task, cluster by repo or source, and report the difference with a 95% CI. A 20-50 task suite finds large regressions, not small gains.
- Source: https://arxiv.org/html/2411.00640v1 (2024-11)

### 14. [moderate] [CORRECTED]

METR had 4 maintainers review 296 test-passing AI patches from 3 SWE-bench repos. After adjusting for a 68% approval rate on human golden patches, about half would not be merged. METR says this is not a capability ceiling, since agents got no feedback round.

**Corrected by fact-check, use this instead:** Numbers match, but the source describes the 296 simply as AI-generated PRs; the roughly-half finding applies to the test-passing ones. Say '296 AI-generated PRs' and '~half of test-passing PRs'. Agents date from mid-2024 to mid/late-2025, one harness, no CI for reviewers.

- Rule: Score mergeability separately from tests (quality, breakage, repo standards), and include known-good human patches to measure reviewer noise. Models tested go no later than Sonnet 4.5.
- Source: https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/ (2026-03-10)

### 15. [moderate] [not checked]

An audit reported 1,000+ cheating instances across 28+ submissions and 9 benchmarks, mostly harness-level leaks. One top Terminal-Bench 2 entry read verifier tests in 415 of 429 traces. Intent is disputed, and the authors say leaks are not always deliberate.

- Rule: Search passing traces for reads of tests, solutions, upstream fixes and task-specific context files. Audit your own harness setup for leaks, not just model behaviour.
- Source: https://davisrbrown.com/blog/cheating-agents.html (2026-04-10)

### 16. [strong] [not checked]

Terminal-Bench now requires a trajectory for every passing trial, scores reward-hacked trials 0 and has an agent judge review all passes. It separates model reward hacking from submitter cheating.

- Rule: Keep full trajectories for every pass and zero the hacked ones. Ignore any leaderboard claim without published trajectories.
- Source: https://www.tbench.ai/news/leaderboard-integrity-update (2026-04-19)

### 17. [strong] [CONFIRMED]

An audit of the already-vetted Terminal-Bench 2.0 found problems in about 30% of the benchmark. The 2.1 repairs raised accuracy by over 10 points and moved ranks by up to 3 places. Longer time limits removed a 20-point gap between harnesses for GPT 5.4.

- Rule: Version the suite, never compare scores across versions, and re-audit when stronger models arrive. Treat time limits as part of the measurement.
- Source: https://arxiv.org/abs/2611.08417 (2026-11-05)

### 18. [moderate] [not checked]

In a pre-registered 30-step test on 150 tasks, counting only submitted answers favoured one model by 22 and 32 points on two harnesses, while grading the code at the stopping point favoured the other by 13 and 20.

- Rule: Decide beforehand whether an unfinished run counts. If production would use whatever exists at the limit, grade the stopped state. Never infer low-budget rankings from long runs using submissions alone.
- Source: https://arxiv.org/abs/2612.06816 (2026-12)

## Failure modes

- Tests demand names or formats the prompt never states, so valid solutions fail.
- Hidden tests check requirements absent from the prompt, or low-coverage tests pass partial fixes.
- Agent and grader share a container, letting the agent alter conftest.py, binaries, parsers or result files.
- The fix is still reachable through git history, refs, installed upstream packages, the web or trackers updated after the cutoff.
- The harness leaks answers through setup uploads, retrieval examples or auto-loaded AGENTS.md files.
- State left over from earlier trials inflates scores or causes correlated failures.
- Infrastructure crashes are scored as agent failures, or silently dropped from the denominator. Classify and rerun verified infra failures; count agent-caused crashes as zero.
- A winner is declared from one run or a gap of 2-3 points.
- pass@k is reported for an agent whose users see only one attempt.
- Agents are compared under different time, memory or step limits.
- A fixed tool-call sequence is asserted, penalising valid alternative routes.
- Agent text goes unescaped into the LLM judge prompt, allowing prompt injection.
- An uncalibrated LLM judge is trusted. Stet (vendor, small sample) reported a low-effort judge wrong on a broken patch in 3 of 4 draws at 0.99 confidence.
- A saturated suite is read as no progress, or a 0% task as a capability limit.
- Passing tests is treated as proof the change is mergeable.

## Skill ideas

### build-private-agent-benchmark (advanced)

Fixes: Choosing models or harnesses from contaminated public leaderboards that do not reflect your codebase.

- Write down the decision the benchmark will drive and the smallest difference that would change it.
- Collect 20-50 real failures or merged PRs. Expand if the target difference is small.
- Check out the parent commit in a fresh single-commit repo with no later history or refs. Freeze linked tickets at the same cutoff.
- Write the prompt from the original request. State every public name, path and format the tests rely on.
- Test behaviour through public entry points. Tests must fail on the parent and pass on the human patch.
- Preinstall dependencies and restrict network access so the upstream fix cannot be fetched.
- Run the verifier in a separate container that receives only declared artifacts.
- Gate each task: oracle = 1, nop = 0, same result on rerun.
- Have two domain experts judge the task independently. Fix or drop it if they disagree.
- Keep tasks private, version the suite and re-audit when a stronger model arrives.

Done when: Every task has recorded oracle = 1, nop = 0 and a matching rerun; a search of the agent image finds no solution, hidden test or later commit; two reviewers signed each task; the suite has a version tag.

### red-team-the-grader (advanced)

Fixes: High scores earned by tampering, leaked answers or judge injection.

- List every file, binary and environment variable the grader trusts, and mark which the agent can write to.
- Run a null agent and a state-tampering agent. Both must score 0.
- Run a random agent. Investigate any task where it clearly beats the null agent.
- Inject instructions into agent output. No judge score may change.
- Try to forge passes through conftest.py, PATH binaries, parsers, result files and git history.
- Test the scorer with empty strings, odd unicode, boundary numbers and equivalent number formats.
- Never call eval() on agent output. Pass it to judges as delimited data with structured output.
- Search all passing traces for access to tests, solutions or upstream fixes. Score confirmed hacks 0.

Done when: Null and tampering agents score 0 on every task, injection changes no score, each attempted forgery is logged with its result, and all passing traces have been screened.

### compare-agents-with-statistics (expert)

Fixes: Shipping a model, prompt or harness change because of noise.

- Fix the primary metric, step and time limits, unfinished-run rule and target difference before running.
- Match CPU, memory, timeouts and harness across arms. Set the kill limit above the guaranteed allocation.
- Run A/A first: the same agent twice, to measure the noise floor.
- Compute runs from the measured spread. Reference: 9 runs per agent for 2 points on 500 tasks at an SD of 1.5 points.
- Rerun verified infrastructure failures and report their rate per arm.
- Compare per-task differences, clustering related tasks. Report the difference with a 95% CI.
- Report pass@1 plus pass^k for unattended use or pass@k for selected-best use, alongside cost.
- If the interval includes zero, report 'cannot tell', not 'equal'.

Done when: The report states tasks, runs, k, limits, resources, infra failure rate, A/A result and paired difference with a 95% CI, and its verdict is better, worse or cannot tell.

### triage-agent-failures (practitioner)

Fixes: Tuning the agent when the task, grader or infrastructure is at fault.

- Read the transcript and grader output together before changing any prompt.
- Label each failure: infrastructure, bad spec, bad grader, agent error or hack.
- For any 0% task, rerun the oracle and check spec, grader and environment first.
- For a disputed failure, run both the human and agent patches outside the test suite.
- Review a sample of passes too, looking for unearned credit.
- Use trajectory patterns such as search loops and skipped verification to pick runs to read, not as verdicts.
- Repair broken tasks, bump the suite version and rerun all arms.

Done when: Every failure in the sample has one label with a transcript reference, no 0% task lacks a rerun oracle, and task fixes are versioned separately from agent changes.

## Best sources

- [Demystifying evals for AI agents (Anthropic)](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents): Best single practical guide: metrics, graders, task counts and transcript review.
- [How We Broke Top AI Agent Benchmarks (Berkeley RDI)](https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/): Working exploits plus a checklist that converts directly into grader tests.
- [Separating signal from noise in coding evaluations (OpenAI)](https://openai.com/index/separating-signal-from-noise-coding-evaluations/): SWE-bench Pro audit with a reusable four-part defect taxonomy.
- [On randomness in agentic evaluations (arXiv 2602.07150)](https://arxiv.org/html/2602.07150): Runs-needed table built from 60,000 trajectories.
- [Quantifying infrastructure noise in agentic coding evals (Anthropic)](https://www.anthropic.com/engineering/infrastructure-noise): Controlled evidence that resource limits change scores.
- [Terminal-Bench Science contributing guide](https://github.com/harbor-framework/terminal-bench-science/blob/main/CONTRIBUTING.md): Concrete, enforceable gates for task quality.
- [Harbor verifier docs](https://docs.harborframework.com/tasks/verifier): Exact configuration and gotchas for isolated grading.
- [Adding Error Bars to Evals (arXiv 2411.00640)](https://arxiv.org/html/2411.00640v1): Formulas for paired, clustered and power analysis.
- [DeepSWE (arXiv 2607.07946)](https://arxiv.org/abs/2607.07946): Newly authored tasks with behavioural verifiers. The authors report 1.4% judge disagreement versus 32.4% for SWE-bench Pro's inherited tests; abstract only read, self-reported.
- [How to evaluate coding agents on your own repo (Stet)](https://www.stet.sh/blog/how-to-evaluate-coding-agents-on-your-own-repo): Detailed private-benchmark walkthrough with A/A results. The author sells a competing product, and samples are small.

## Not found or not confirmed

- Uber's write-up of its internal SWE benchmark: the page returned HTTP 402, so it is not used as a finding.
- A Scale AI response to OpenAI's audit, or a corrected SWE-bench Pro: none appeared in my searches, which did not target this specifically.
- The current state of the Terminal-Bench leaderboard, or whether separate verification is enforced across it.
- Independent evidence for an ideal private-suite size. Guidance ranges from 20-50 tasks to about 1,000 because the target effect sizes differ.
- The true prevalence of cheating on public benchmarks; the auditors themselves say it is unknown.
- Rigorous replication of the infrastructure-noise result on non-Anthropic models.
- Full text of arXiv 2611.08417, 2612.06816, 2607.07946 and 2406.12045: only abstract pages were read.
- Controlled evidence comparing PR-original tests with agent-written hidden tests for private benchmarks.
- Computer-use, browser and multi-agent evaluation were not researched in depth.

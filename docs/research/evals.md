# evals

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Strongest practice: read traces first, name failure modes, then write the cheapest grader per mode (code before judge). Validate each judge against human labels on a held-out split, reporting TPR and TNR instead of raw accuracy. Compare versions on paired cases with intervals, and separate infrastructure errors from failures. Small suites catch only large regressions: detecting 3 points at 80% power took about 969 questions in Miller's example. Binary versus Likert is contested: practitioners prefer binary for label clarity, while an October 2026 paper found binary loses ranking resolution (against GPT-4 labels, not human ones). The two uses differ: binary for gating a named failure, finer scales for ranking candidates. Offline-to-online validity is weak: GitHub Copilot found no significant offline/online association after correction, and Spotify recommends ship/kill/escalate. OpenAI's hosted Evals had an announced November 30, 2026 shutdown, so keep datasets and graders in git. Much of the workflow advice is expert opinion from people who sell courses or tools. Pages were read through a summarising fetch tool, sometimes partially, so re-check quotes and numbers before publishing.

## Findings

### 1. [moderate] [CONFIRMED]

Error analysis comes before evaluators: review about 100 diverse traces as a floor, open-code 30-50 yourself before letting an LLM group the notes, and stop when new traces stop changing the failure modes. Record the first upstream failure, because errors compound.

- Rule: Do not write a judge until a failure taxonomy with counts exists. Include some random traces in each batch. Continue past 100 while still learning.
- Source: https://hamel.dev/blog/posts/evals-faq/ (2026-09-18, modified 2026-11-28)

### 2. [moderate] [not checked]

Users need criteria to grade outputs, but grading outputs is what helps them define criteria (criteria drift). Criteria cannot be fully fixed in advance.

- Rule: Treat rubric v1 as provisional. Grade a batch, revise the rubric, then relabel earlier items under the final version before measuring judge agreement (the relabelling step is my inference).
- Source: https://arxiv.org/abs/2404.12272 (2024-04-18)

### 3. [moderate] [not checked]

For agents, 20-50 simple tasks from real failures is enough to start. Two domain experts should independently reach the same verdict, each task needs a reference solution, and a 0% pass rate over many trials usually means a broken task.

- Rule: Before trusting a suite, run the reference solution through every grader and require a pass. Investigate any 0% task as a task bug first. Include cases where the behaviour should not occur.
- Source: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents (2026-01-09)

### 4. [strong] [CONFIRMED]

Grader bugs can dominate scores: on CORE-Bench, Opus 4.5 went from 42% to 95% after grading bugs were fixed and a less constrained scaffold was used. One grader rejected 96.12 when expecting 96.124991....

- Rule: Read transcripts of failures and some passes before reporting a score. Grade outcomes, not exact tool-call sequences.
- Source: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents (2026-01-09)

### 5. [moderate] [not checked]

Capability and regression evals have opposite targets: capability suites start at a low pass rate, regression suites should sit near 100%. A saturated suite gives no improvement signal.

- Rule: Keep two suites. Graduate saturated capability tasks into regression. Never judge an improvement on a suite already near 100%.
- Source: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents (2026-01-09)

### 6. [strong] [not checked]

pass@k (any success) rises with k while pass^k (all succeed) falls: a 75% per-trial rate gives about 42% at pass^3.

- Rule: State which metric the product needs. Use pass^k for customer-facing agents and pass@k only when retries are acceptable and a success can be recognised.
- Source: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents (2026-01-09)

### 7. [moderate] [CONFIRMED]

Recommended judge data: 100-200 labelled examples per failure mode, split 10-20% train (prompt examples), 40-45% dev, 40-45% test, with 30-50 passes and 30-50 fails in both dev and test. Use one judge per failure type.

- Rule: Only train examples may enter the judge prompt. Tune on dev, score test once, and report TPR and TNR separately. Set targets by the cost of misses versus false alarms; the source gives no universal target.
- Source: https://hamel.dev/blog/posts/evals-faq/ (2026-09-18, modified 2026-11-28)

### 8. [strong] [not checked]

Raw accuracy and kappa each mislead under class imbalance. In one study a judge scored 0.880 accuracy against 0.876 for an always-positive baseline, with specificity 0.424. Kappa can be low despite high raw agreement when nearly all items share one label.

- Rule: Always report the 2x2 table, N, both base rates and the majority-class baseline. Compare kappa across criteria only when prevalence is similar. Report abstention and parse-failure rates separately, and mark undefined metrics NA, not zero.
- Source: https://arxiv.org/html/2606.00093 (2026-07-31 (v2))

### 9. [moderate] [CONFIRMED]

A judge's raw pass rate is biased. The corrected estimate is (p + specificity - 1) / (sensitivity + specificity - 1), with an interval that includes calibration uncertainty. In the paper's example, about 200 human labels were needed for a 95% interval narrower than 0.1.

- Rule: When reporting an absolute pass rate from a judge, publish raw p, sensitivity, specificity, all sample sizes and the corrected interval. Once judged n is large, only more human labels narrow it.
- Source: https://arxiv.org/html/2511.21140v3 (arXiv 2511.21140 (first posted 2025-11), v3)

### 10. [moderate] [CONFIRMED]

Sharing one judge calibration across two models can confidently reverse the comparison. In math and biology MMLU-Pro cases, both naive and shared-calibration corrected estimates had the wrong sign with intervals excluding zero. Correction becomes unstable as sensitivity + specificity - 1 gets small. No numeric cutoff is given.

- Rule: When comparing models or prompts, estimate judge sensitivity and specificity separately on each system's outputs. If they differ, do not reuse the calibration; prefer model-specific labels (the paper favours PPI++) or weaken the claim.
- Source: https://arxiv.org/html/2605.06939v1 (2026-05 (from arXiv ID))

### 11. [contested] [CONFIRMED]

Binary versus finer scales is contested. Practitioners favour binary because Likert gaps are subjective and annotators drift to the middle. A 2026 study of 15,406 responses found binary worst for ranking: top scores tied on 77-78% of prompts, versus 60-66% for Likert-5 and 40-47% for 0-100. Its reference was GPT-4 scores, not human labels, and it found no detectable format ranking downstream.

- Rule: Use binary for a named failure mode or a gate; decompose gradual quality into several binary checks. Use Likert-5, 0-100 or pairwise when ranking candidates or selecting data. Report tie rate and parse rate. This split by use is my synthesis.
- Source: https://arxiv.org/html/2610.17158 (2026-10-12)

### 12. [strong] [not checked]

Pairwise judges have position and verbosity bias. When order was swapped, GPT-4 was consistent 65.0% of the time and Claude-v1 23.8%; a repetitive-list attack fooled GPT-3.5 and Claude-v1 91.3% of the time and GPT-4 8.7%. Reference-guided grading cut GPT-4 math grading failures from 14/20 to 3/20. Self-preference was inconclusive.

- Rule: Run both orders and count a win only if verdicts agree, else a tie. Test your judge with a padded-answer control. Supply a reference for checkable answers. The magnitudes are from 2023 models, so remeasure on yours.
- Source: https://ar5iv.labs.arxiv.org/html/2306.05685 (2023-12-24 (v4))

### 13. [moderate] [not checked]

Judges disagree with themselves across identical runs: on MT-Bench the most consistent of three open-weight judges gave the same verdict in all three runs only 61.3% of the time. Majority of 3 added about 1.2-2.5 points of balanced accuracy over a single run on SummaC; disabling sampling did not help.

- Rule: Run the judge at least 3 times on a sample and report self-agreement before using it. Do not treat temperature 0 as a reliability fix. Only open-weight models were tested.
- Source: https://arxiv.org/html/2510.27106 (2025-10 (from arXiv ID))

### 14. [strong] [CONFIRMED]

Small suites cannot detect small changes. In Miller's paired example, detecting a 3-point difference at 5% significance and 80% power needs about 969 questions. With 198 questions the minimum detectable effect was 13.2 points, falling to 7.5 with 10 samples per question.

- Rule: Compute minimum detectable effect from pilot variance before running. If it exceeds the change you care about, add cases, add resamples, or state that the suite is only a smoke test.
- Source: https://arxiv.org/html/2411.00640v1 (2024-11-01)

### 15. [strong] [CONFIRMED]

Compare systems by per-question paired differences. Frontier-model question scores correlate 0.3-0.7, so pairing reduces variance for free. Related questions need clustered standard errors, which can be over three times the naive ones.

- Rule: Average resamples within a question first, take the per-question delta, and cluster by document, conversation or template. Never pool K x n answers as independent.
- Source: https://www.anthropic.com/research/statistical-approach-to-model-evals (2024-11-19)

### 16. [moderate] [not checked]

A paired non-inferiority gate blocks when the lower 95% bound of candidate minus baseline is at or below a chosen margin (-0.02 in the example). The looser alternative blocks only when the upper bound is below it. Timeouts, NaNs and malformed judge output are never passes and never dropped. Must-pass, must-fail, boundary and malformed controls test the grader each run.

- Rule: Choose the margin and direction by the cost of blocking good versus shipping bad changes. Join by stable case ID, fail on incomplete coverage as an infrastructure error, and keep safety invariants as zero-tolerance checks outside the average. Pin judge model and prompt too.
- Source: https://oneuptime.com/blog/post/2026-08-31-llm-evaluation-ci-regression-gate/view (2026-08-31)

### 17. [strong] [not checked]

Infrastructure alone moved Terminal-Bench 2.0 by 6 points between strict and uncapped resources (p < 0.01). Infrastructure error rate fell from 5.8% at 1x to 2.1% at 3x and 0.5% uncapped.

- Rule: For agent evals, fix and record CPU, RAM and time limits, with separate guaranteed and hard-kill values. Be sceptical of leads under 3 points unless configurations match.
- Source: https://www.anthropic.com/engineering/infrastructure-noise (2026-02-05)

### 18. [moderate] [CORRECTED]

Offline scores may not predict online outcomes. Across 20 GitHub Copilot A/B-tested candidates, no displayed offline/online association was significant after multiplicity correction, and one benchmark's correlation changed sign between phases. With only 8-10 experiments per phase this is underpowered, not proof of no relationship.

**Corrected by fact-check, use this instead:** The 20 candidates, the null after Benjamini-Hochberg correction and 8-10 experiments per phase are confirmed. Corrected: sign changes appear for more than one offline metric (Output View Kind no-edit count and POE accepted-to-no-edit count, against ARC). The authors did not formally test phase differences, so the flips are descriptive. 'Underpowered' is a fair inference, not a quoted statement; the paper says bootstrap intervals show substantial uncertainty.

- Rule: Use offline suites to screen known failures and regressions. Do not claim user impact without an online test. Log each launch's offline delta next to its online delta.
- Source: https://arxiv.org/html/2611.33314v1 (2026-11 (from arXiv ID))

### 19. [moderate] [not checked]

Spotify proposes a three-way gate: ship on a strongly positive offline effect, kill on a strongly negative one, and A/B test the middle. Thresholds become more extreme as offline/online correlation weakens. Mixing change types can fake a correlation, and no minimum number of past experiments is stated.

- Rule: Skip the A/B test only with a homogeneous history of paired offline and online effects. Keep randomly A/B testing a small share of would-be ship and kill decisions to detect drift.
- Source: https://engineering.atspotify.com/2026/11/when-can-you-ship-on-offline-evals-alone (2026-11-19)

### 20. [strong] [CONFIRMED]

OpenAI's migration guide gives November 30, 2026 as the shutdown date for the hosted Evals API and dashboard and shows moving to Promptfoo. It warns that a perfect score may mean a hard case vanished, and that a migration which makes every known failure pass is broken.

- Rule: Keep cases, prompts, graders and results in git, independent of any vendor. When changing eval tools, replay saved outputs first and require identical per-case verdicts, including known failures.
- Source: https://developers.openai.com/cookbook/examples/evaluation/moving-from-openai-evals-to-promptfoo (2026)

## Failure modes

- Starting with off-the-shelf helpfulness, coherence or faithfulness scores instead of reading traces, which creates false confidence
- Reporting judge accuracy on imbalanced labels, where an always-pass baseline scores almost the same
- Leaking dev or test examples into the judge prompt, or repeatedly tuning against the test split
- Sharing one judge calibration across two systems and getting a confident result with the wrong sign
- Treating a 2-point change on a 50-case suite as real without computing the minimum detectable effect
- Pooling repeated samples or related cases as independent, making intervals too narrow
- Silently dropping timeouts, parse failures or missing cases, which raises the score
- Counting infrastructure failures as model failures, or changing resource limits between compared runs
- Grading the exact tool path, so valid alternative solutions fail
- Ambiguous tasks that check a requirement never stated in the prompt
- State leaking between trials: Anthropic saw Claude gain an advantage by reading git history from earlier trials
- One-sided suites that test only when a behaviour should happen, producing over-triggering
- Judging progress on a saturated suite
- Changing the judge model or prompt without recalibrating or re-scoring the baseline
- Putting slow LLM judges in the synchronous request path as guardrails
- Shipping generic prompt improvements untested: one small study saw Qwen 2.5 7B fall from 26/30 to 9/30 on a RAG suite (https://arxiv.org/abs/2601.22025, abstract only read)
- Claiming user impact from offline gains alone

## Skill ideas

### error-analysis (foundation)

Fixes: Agents jump to writing metrics and judges before anyone knows how the system actually fails.

- Gather about 100 diverse traces, including a random subset; if none exist, handwrite 20 input tuples and then scale synthetically
- Have the human open-code the first 30-50 traces with a pass/fail and a free-text note on the first upstream failure; do not suggest labels before that
- Group the notes into named failure modes, then count each one
- Continue until new traces stop adding or changing modes
- For each mode choose: fix now, code assertion, judge, or ignore, based on frequency times impact
- Rerun after incidents, metric drift or significant changes

Done when: A failure table exists with a definition, count, example trace IDs and chosen action per mode, and the latest batch of traces added no new mode.

### build-eval-suite (practitioner)

Fixes: Suites with ambiguous tasks, brittle graders, leaked state or only positive cases, whose scores mean nothing.

- Start with 20-50 cases drawn from real failures, each with a stable ID and source
- Write a reference solution per task and prove it passes the grader; add a known-bad output that must fail
- Include cases where the behaviour should not happen
- Prefer deterministic graders; use a judge only for what code cannot check
- Grade final state and outcome, not the exact path
- Isolate each trial and record resource limits
- Split capability and regression suites; choose pass@k or pass^k explicitly
- Read failing transcripts, and some passing ones, before reporting any score
- Store cases, graders and results in git

Done when: Every reference solution passes, every known-bad control fails, no 0% task is left uninvestigated, and a sample of failures has been read and judged fair.

### validate-judge (advanced)

Fixes: LLM judges trusted without evidence that they match human judgement.

- Define one judge per failure mode, with a binary verdict for gates and an explicit Unknown option
- Collect 100-200 human labels per mode; aim for 30-50 passes and 30-50 fails in both dev and test
- Split 10-20% train, 40-45% dev, 40-45% test; only train examples may go in the prompt
- Iterate on dev by reading disagreements, then score test once
- Report the 2x2 table, N, TPR, TNR, majority baseline, abstention rate and parse-failure rate
- Run at least 3 repeats on a sample and report self-agreement
- For pairwise judging swap order and call disagreement a tie; include a padded-answer control
- Correct absolute pass rates for sensitivity and specificity, and calibrate per system when comparing
- Recalibrate whenever the judge model, prompt or output distribution changes

Done when: Held-out TPR and TNR with intervals meet targets agreed beforehand from error costs, and the judge model, prompt and label set are versioned together.

### eval-gate (expert)

Fixes: CI gates that flake, pass on missing data, or claim improvements the sample size cannot support.

- Compute the minimum detectable effect from pilot variance; label the suite a smoke test if it exceeds the margin
- Run baseline and candidate on the same case IDs, environment and pinned judge
- Average repeats within a case, take paired deltas, and cluster related cases
- Set the non-inferiority margin beforehand and block or escalate from the interval, not the point estimate
- Enforce safety and security invariants as zero-tolerance checks outside the average
- Report pass, regression, inconclusive and infrastructure error as distinct states; cap retries
- Run cheap assertions on every change and costly judges nightly or before release
- Before skipping an A/B test, require a history linking offline to online effects; otherwise escalate
- Add new production failures to the regression suite

Done when: A deliberately broken candidate is blocked, an unchanged candidate passes on repeated runs, a deleted case causes an infrastructure error, and the report shows the paired delta, interval and minimum detectable effect.

## Best sources

- [LLM Evals: Everything You Need to Know (FAQ), Hamel Husain and Shreya Shankar](https://hamel.dev/blog/posts/evals-faq/): Most complete practitioner workflow, revised November 2026. Expert opinion from authors who promote their own evals plugin.
- [Demystifying evals for AI agents, Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents): Concrete agent-eval rules with real grader-bug examples.
- [Adding Error Bars to Evals, Evan Miller](https://arxiv.org/html/2411.00640v1): Formulas for paired comparison, clustering, power and resampling.
- [How to Correctly Report LLM-as-a-Judge Evaluations](https://arxiv.org/html/2511.21140v3): Bias-corrected estimator, interval and label allocation, with code.
- [Bias and Uncertainty in LLM-as-a-Judge Estimation](https://arxiv.org/html/2605.06939v1): Shows when judge correction reverses model comparisons.
- [Agreement Measurement for Rubric-based LLM Judges](https://arxiv.org/html/2606.00093): What to report for judge agreement, including abstention and prevalence.
- [When Can You Ship on Offline Evals Alone?, Spotify Engineering](https://engineering.atspotify.com/2026/11/when-can-you-ship-on-offline-evals-alone): Decision framework connecting offline evals to A/B tests.
- [Quantifying infrastructure noise in agentic coding evals, Anthropic](https://www.anthropic.com/engineering/infrastructure-noise): Measured effect of resource limits on scores.

## Not found or not confirmed

- A human-labelled, chance-corrected study directly comparing binary with Likert judges; the direct comparison I read used GPT-4 scores as reference
- A source-backed universal TPR/TNR target or numeric cutoff for sensitivity + specificity - 1
- An evidence-based minimum number of past experiments for trusting offline evals over A/B tests
- Independent benchmarks comparing eval tools (Promptfoo, Braintrust, LangSmith, Langfuse, Inspect, DeepEval); I did not open their docs, so no tool recommendation is supported
- Primary confirmation that the OpenAI Evals shutdown actually took effect or of the Promptfoo acquisition terms; only the dated migration guide was opened, the rest came from search summaries
- Current-generation figures for position and verbosity bias; the numbers cited are from 2023 models
- Appendix E of the Copilot paper and the unread tails of several long papers

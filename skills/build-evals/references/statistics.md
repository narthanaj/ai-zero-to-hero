# Sample sizes and comparisons

Open before choosing a sample size, claiming a difference, or publishing a judge-based pass rate.

## Which number is for what

These sizes answer different questions. Never use one to justify another.

| Size | Purpose |
|---|---|
| About 100 traces | finding failure modes (belongs to `error-analysis`) |
| 20-50 cases | a first suite; detects large effects only |
| 100-200 human labels per failure | calibrating one judge |
| About 200 human labels | in one paper's example, a 95% interval narrower than 0.1 on a judge-corrected pass rate |
| About 969 questions | in one worked example, detecting a 3-point paired difference at 5% significance and 80% power |
| 9 runs per agent on 500 tasks | detecting 2 points when the run-to-run SD is 1.5 points; the range was 2-13 depending on variance |

## Smallest detectable difference

Compute it before the main run, from a pilot. Let `sd_d` be the standard deviation of per-case differences, after averaging each case's repeats, and `n` the number of independent cases. For 5% two-sided significance and 80% power:

```
detectable difference = 2.8 * sd_d / sqrt(n)
cases needed          = 7.85 * sd_d^2 / target^2
```

This is the standard normal approximation, so it is rough when `n` is small or few cases change. It and the interval and exact-test advice below are textbook statistics, not findings about LLMs.

Example: with one trial per case and `sd_d` = 0.4, 50 cases detect about 16 points. Detecting 3 points needs about 1,400 cases.

If the detectable difference exceeds the change that matters, add cases, add repeats, or call the suite a **smoke test**. Repeats reduce only within-case noise: with 198 questions in one example, 10 samples each moved the detectable difference from 13.2 to 7.5 points. A pilot in which no case differs gives `sd_d` = 0, which means too little data, not perfect precision.

## Compare two versions

1. Fix the primary metric, target difference, limits and number of runs in advance. Stopping when the result looks good invalidates the interval.
2. Run both versions on the same case IDs with the same judge, environment and limits. Interleave the runs so provider drift hits both (judgement).
3. Run the baseline against itself first (**A/A**). Its spread is the noise floor.
4. Average repeats within each case, then take candidate minus baseline per case. Pooling K x n answers as independent makes the interval falsely narrow.
5. Cluster cases that share a document, conversation, template or repo. Clustered standard errors can be over three times the naive ones. Resample or average whole clusters.
6. Report the mean difference with a 95% interval, plus how many cases got better and worse. With few cases or clusters, normal and bootstrap intervals are unreliable. For one binary trial per independent case, use an exact test on the cases that changed.
7. State one verdict: better, worse or cannot tell. "No significant difference" does not show equality.

Checking many metrics or slices produces false wins. Name one primary metric, then correct the rest or label them exploratory.

Keep safety invariants out of the average: report any violation on its own. Setting the margin that blocks a release belongs to `/release-ai-change`.

## Small counts

Zero failures in `n` independent trials still allows a true failure rate up to about `3/n` (95% upper bound). So 30 clean passes are compatible with failing 1 time in 10. Use a Wilson or exact interval for a single pass rate; the usual normal formula collapses at 0% and 100%.

## Repeated trials

- **pass@k**: at least one of k succeeds. Use only when a reliable check or person picks the winner.
- **pass^k**: all k succeed. Use when each run reaches a user unattended.

At 75% per trial, pass^3 is about 42%. Always state k and the per-trial rate. Compute each metric per case and then average; raising the suite-wide mean to the power k is wrong when cases differ in difficulty.

## Pass rates from a judge

A judge's raw pass rate `p` is biased. With positive = pass, on held-out human labels:

```
corrected = (p + TNR - 1) / (TPR + TNR - 1)     clip to [0, 1]
```

- Publish raw `p`, TPR, TNR, every sample size and the corrected interval.
- The interval must include calibration uncertainty. One way: resample the judged cases, the human-pass labels and the human-fail labels separately, recompute, and take percentiles.
- Once many cases are judged, only more human labels narrow the interval.
- As TPR + TNR approaches 1, the correction becomes unstable and the judge carries almost no signal. Fix the judge instead.
- Comparing systems requires calibration on each system's outputs. Without those labels, weaken the claim.

## Offline versus online

Use the suite to screen known failures and regressions. Among 20 GitHub Copilot candidates that were A/B tested, no offline/online association survived multiplicity correction. With 8-10 experiments per phase, that is weak evidence either way. Log each launch's offline and online change side by side.

## Sources

- https://arxiv.org/html/2411.00640v1
- https://www.anthropic.com/research/statistical-approach-to-model-evals
- https://arxiv.org/html/2602.07150
- https://arxiv.org/html/2511.21140v3
- https://arxiv.org/html/2605.06939v1
- https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
- https://hamel.dev/blog/posts/evals-faq/
- https://arxiv.org/html/2611.33314v1
- https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm (Wilson interval)

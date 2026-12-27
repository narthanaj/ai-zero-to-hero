# Measuring impact

Open when someone will claim, or decide on, the value of agents for maintenance. Start before the work does, because the baseline cannot be rebuilt later.

## What not to say

- **"It felt faster."** In a 2025 trial, developers believed they had been about 20% faster when they were 19% slower. Those tools are now old, so do not quote the slowdown as current either.
- **"Studies show X% faster."** Newer estimates lean towards a speedup, but task time and pull request counts measure different things and cannot be combined. Say "probably positive, size unknown" and measure locally.
- **"Pull requests are up."** One study of early adopters found more merged pull requests; others found complexity and static-analysis warnings rising and staying up. One randomised trial found no significant difference when others later extended AI-assisted code, so measure your own.
- **"It saved N developer-years."** Published migration savings are mostly the teams' own estimates. Label yours as an estimate too.

## 1. Write the question

Name the decision, who makes it, and the result that would change it. If no decision depends on the answer, skip the study, say so, and report only outcome counts already available.

**Done when** the decision and the deciding result are written, or measuring was dropped.

## 2. Record the baseline

Choose one measure from each row, using data the project already has:

| Kind | Examples |
|---|---|
| Speed | Time from start to merged; units accepted per week |
| Quality | Reverts, rework within 30 days (judgement), change failure rate, escaped defects |
| Code health | Static-analysis warnings and complexity on the touched code |
| Human cost | Review hours, hand-finished units, agent spend |

Before each unit starts, record an estimate of the time without an agent.

**Done when** baseline values are saved with their dates and queries, or marked unavailable.

## 3. Choose a comparison

Best first:

1. Assign similar units at random to agent or no agent. Log units people refuse to do without an agent, because leaving them out biases the result.
2. Compare with similar teams or repos that did not adopt, over the same period.
3. Compare with the period before. This is weak: say what else changed.

Easy units tend to go to the agent first. Compare like with like by class, and count the tail that people finished.

**Done when** the comparison and its main weakness are written.

## 4. Report

```
Decision:
Speed: before, after, interval or "sample too small"
Quality and code health: before, after
Human cost: review hours, hand-finished units, spend
Cost per accepted unit:
Comparison and weakness:
Estimates, not measurements:
Next reading: date
```

- Count accepted, merged work. With several agents in parallel, use accepted units per week, not time per task.
- Never report speed without quality beside it.
- Take another reading after the third month (judgement). In one study of Cursor adoption, extra output faded after two months while complexity stayed.
- Measure teams and workflows, not individuals. People optimise a number they are judged on.

**Done when** the report has one speed and one quality figure, or states which could not be measured, and the next reading has a date and an owner.

## Sources

- https://arxiv.org/abs/2507.09089 (METR trial, 2025)
- https://metr.org/blog/2026-02-24-uplift-update/
- https://arxiv.org/html/2607.01418 (Microsoft rollout)
- https://arxiv.org/html/2511.04427v3 (Cursor adoption)
- https://arxiv.org/html/2601.13597v2 (coding agents in open-source repos)
- https://arxiv.org/abs/2507.00788 (randomised trial of later maintenance)

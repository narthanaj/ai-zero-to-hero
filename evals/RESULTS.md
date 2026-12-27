# Test results

Run on 2026-12-27 with Claude Code 2.1.358, model `claude-opus-5-6`, judge `claude-sonnet-5-6`. Total cost at list price: about $65, including the pilot.

## How to read this

- Each value case ran 3 times with the pack and 3 times without. Scores are the share of criteria met.
- One or two cases per skill and 3 runs per side detect only large effects. Gaps under about 20 points could be chance.
- The criteria were written by the pack's author from the same research as the skills. A gain shows that Claude follows the advice, not that the advice is right for every project.
- Every case is a single question answered in text. Nothing here tests long sessions, real code changes or whether `learn-ai-dev` helps people learn.

## Value: does the skill improve the answer?

| Skill | Round 1: with / without | Round 2, harder case: with / without | Verdict |
|---|---|---|---|
| `learn-ai-dev` | 100 / 17 | not run | gain |
| `ship-llm-feature` | 100 / 75 | not run | gain |
| `prepare-dataset` | 100 / 80 | not run | gain, one criterion |
| `build-agent` | 100 / 100 | 80 / 60 | gain on the harder case |
| `build-evals` | 100 / 100 | 100 / 80 | gain on the harder case, one criterion |
| `delegate-with-proof` | 67 / 67, rerun 60 / 67 | 100 / 80 | gain when writing a handoff; not used when checking a diff |
| `error-analysis` | 100 / 83 | not run | small gain |
| `maintain-with-agents` | 100 / 100 | 100 / 87 | small gain |
| `choose-approach` | 100 / 89 | not run | small gain |
| `agent-ready-repo` | 100 / 92 | not run | small gain |
| `build-retrieval` | 75 / 75, rerun 100 / 100 | 100 / 100 | no measured gain |
| `operate-ai-system` | 100 / 100 | 83 / 83 | no measured gain |
| `post-train-model` | 100 / 100 | 100 / 100 | no measured gain |
| `release-ai-change` | 100 / 100 | 100 / 100 | no measured gain |
| `run-ml-experiment` | 100 / 100, rerun 100 / 100 | 73 / 73 | no measured gain; the skill rarely started |
| `secure-agent` | 100 / 100, rerun 100 / 100 | 80 / 80 | no measured gain; did not start on the harder case |
| `serve-model` | 100 / 100 | 100 / 100 | no measured gain |
| `ask-ai-hero` | 100 / 100 | not run, it only routes | no measured gain |

Where both sides score 100, the case was too easy to show a difference either way.

The one lower score, `delegate-with-proof` at 60 against 67, came from runs where the skill never started, so it reflects run-to-run variation.

## Triggers: does the skill start when it should?

A case passes when the skill starts in at least 2 of 3 runs, or, for a near-miss, in at most 1 of 3.

| | Round 1 | Round 2, after revising 4 descriptions |
|---|---|---|
| Should start | 16 of 21 | 25 of 28, including 7 new prompts |
| Should stay quiet | 21 of 21 | 21 of 21 |

Still missing after round 2:

- `build-evals`: "A got 41 of 50, B got 44 of 50, is B better?" (1 of 3) and a similar new prompt (0 of 3). Claude answers directly.
- `delegate-with-proof`: "work through 12 small issues tonight while I sleep" (1 of 3).

## Known gaps

- `operate-ai-system` did not lead Claude to relate cost to successful outcomes, although the skill covers it.
- `build-agent` did not lead Claude to propose trying the tools on realistic requests.
- `run-ml-experiment` started in 0 of 6 churn runs and 1 of 3 forecast runs when asked to write up a result.
- When shown a finished diff, Claude reviews it directly and skips `delegate-with-proof`. Neither side told the user to rerun the original tests independently.

## Changes between rounds

- Rewrote the descriptions of `build-evals`, `run-ml-experiment`, `delegate-with-proof` and `secure-agent`.
- Corrected one `build-retrieval` criterion that failed answers for fixing a permission leak before diagnosing. It had failed both sides equally.
- Round 2 cases were written before any of them ran. No case was dropped.

## Run it again

```bash
python3 scripts/make-evals.py
claude plugin eval . --ablation none --tag trigger --no-publish --max-cost-usd 25
claude plugin eval . --tag value --no-publish --max-cost-usd 80
```

The exit code reflects only the score with the pack. Compare `aggregates.delta` for each case to see what the pack adds.

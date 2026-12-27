# Reproducing papers

The usual agent failure is a pipeline that runs end to end without the paper's key idea in it. In one test of coding agents on 47 AI papers, only 23.9% of runs succeeded; one completed every stage with the key component disabled and scored 0.

## 1. Write the contract before coding

Add this to the run record:

```
Claim: the one result to reproduce, with table or figure number
Target: value, metric definition, split, and tolerance fixed now
Scale: full, or reduced how; what a reduced run can and cannot show
Components: each method-defining part -> how to toggle it -> evidence it is active
Unspecified: each detail the paper omits -> default chosen -> why
Output: file paths and schema
```

Keep the paper's settings; retuning is a separate, later experiment. Read the appendix and any official code. Where code and paper disagree, record both and say which one you follow. Treat downloaded code as untrusted: read it, then run it isolated from credentials.

Reproduction is easy to underestimate. One careful project planned 3 months and took 8. Agree a time and compute cap with the user.

## 2. Close a small loop first

1. Pin the environment and data version.
2. Pass the checks in [training-checks.md](training-checks.md). If a tiny batch does not overfit, stop.
3. Run data, method, metric and output file end to end at toy scale.
4. Toggle each component. Its internal effect must change (a loss term, mask, tensor or count). If nothing changes, it is not connected.
5. Check the metric code on inputs with a known answer.

## 3. Baseline, then method

Reproduce the paper's **baseline** first. If it misses, the setup is wrong and a method result means nothing yet. If your tuned baseline beats the paper's, report that: the claimed gain may come from weak tuning.

Run several seeds. In the 8-month project, settings trusted after one success later worked one time in three. Follow up every anomaly, including runtime and speed.

## 4. Keep results honest

- Every result file comes from a logged command. Agents whose simulations failed have written well-formatted data from approximations, even when told not to. Rerun one result at random and compare.
- Empty, constant or suspiciously perfect output is a stop condition.
- Give descriptive keys to results (`baseline_test_f1_mean_5seeds`) and build tables from the files.
- Keep evaluator code, labels and earlier results read-only, and diff them at the end. Asking an agent not to cheat reduces it only slightly.
- When agents iterate on a score, cap and log held-out submissions, keep one split they never score against, and confirm any gain on an untouched dataset.

## 5. Give one verdict

| Verdict | Meaning |
|---|---|
| Reproduced | Within the tolerance fixed in step 1, components shown active |
| Partly reproduced | Direction holds, size does not; or only some claims hold |
| Not reproduced | Faithful run at sufficient scale misses the tolerance |
| Not testable here | Data, scale or details are missing |

List deviations and assumptions beside it. A miss with undisclosed details or reduced scale is not proof that the paper is wrong. In the main record, map reproduced to `adopt`, not reproduced to `reject`, and the other two to `cannot tell`.

## Sources

- https://arxiv.org/html/2612.03381 (ReproBoundary)
- https://arxiv.org/html/2603.27646v1 (PRBench, fabricated outputs)
- https://arxiv.org/html/2610.38691v1 (misattributed numbers)
- https://metr.org/notes/2026-12-19-five-basic-questions-about-reward-hacking/
- https://alignment.anthropic.com/2026/automated-w2s-researcher/
- https://amid.fish/reproducing-deep-rl
- https://neurips.cc/public/guides/PaperChecklist (reporting checklist)

# Distillation

Open when moving a larger model's quality into a smaller one, or repairing abilities lost in tuning. Put results in the record's "Method checks" line.

## 1. Check that it is allowed and worth it

- Read the teacher's licence or terms for training on its outputs. If they forbid it or are unclear, stop and ask the user; a different teacher may be the answer.
- Score the teacher on your own eval. The student is unlikely to pass a target the teacher misses.
- Score the untuned student with the best prompt. It may already be enough.
- Estimate lifetime request volume. Low volume may never repay the training and upkeep.

## 2. Pick the method

| Situation | Method |
|---|---|
| Teacher gives text only | SFT on filtered teacher outputs |
| Teacher can score the student's tokens, and vocabularies match | Consider on-policy distillation, before RL |
| Student almost never produces the behaviour | SFT on teacher outputs first, then on-policy |
| Tuning damaged general abilities | On-policy distillation from the **original** model |

**On-policy distillation**: the student generates, the teacher returns a log-probability for each generated token, and the student is trained toward the teacher (usually per-token reverse KL). An API that returns log-probs only for its own output cannot do this. Test the call on one student completion before planning around it, and check that both tokenizers give identical IDs for it (judgement).

In one vendor test it scored about the same as RL on a math benchmark. Its estimated compute saving was against SFT and rests partly on an extrapolated SFT baseline, so measure your own. In the same post, distilling from the original model restored most, not all, of the instruction following lost to document training.

## 3. SFT on teacher outputs

1. Generate from production-like prompts taken from the training split only. A teacher answer to a test prompt is leakage.
2. Filter with the eval's verifier or a validated judge. Record the share rejected, and read a sample of both kept and rejected.
3. Check what filtering did to difficulty: keeping only passes can remove the hard cases.
4. Tag each row with teacher, version, prompt and date. Keep the real data beside it.
5. Follow [sft.md](sft.md). If the teacher states facts the student lacks, the unknown-fact probe applies.

## 4. On-policy distillation

**Choose the teacher by fit, not leaderboard rank.** In one study a stronger teacher gave a student no gain where another, closer one did. Prefer the student's own lineage, a similar reasoning style, and a capability the student lacks.

**Measure top-k token overlap first**: on the student's own completions, the average share of tokens common to both models' top k at each position. In that study, overlap rose in healthy runs and stayed flat from the start in failing ones.

- Low overlap at the start: SFT on teacher rollouts first, and use the teacher's own prompt template.
- Overlap flat or falling during training: stop, then warm up with SFT or shorten responses.
- Cap response length. Moderate caps of 3K to 7K tokens worked best there, longer ones collapsed late and very short ones gave too little signal. Set yours from the task.
- Log overlap, the entropy gap between the models, gradient norm and held-out score.

Nearly all of this evidence is math. On other tasks, run a small pilot before trusting it.

## 5. Compare fairly

Beside the distilled student, report the teacher, the prompted student, and a tuned SFT student given an equal teacher-token budget. Include cost and latency measured on the serving stack, since that was the reason to distil.

**Done when** the student meets the target score, cost and latency on held-out data within the regression limits, beats the prompted student, and beats the equal-budget SFT student if a costlier method was used. A comparison that was not run is listed as a gap.

## Sources

- https://thinkingmachines.ai/blog/on-policy-distillation/
- https://arxiv.org/html/2604.13016
- https://arxiv.org/abs/2404.01413
- https://arxiv.org/html/2405.05904v3

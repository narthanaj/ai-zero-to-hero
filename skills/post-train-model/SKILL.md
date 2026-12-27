---
name: post-train-model
description: Fine-tune, reinforce or distil a language model once prompting and retrieval have been shown to fall short, and prove the result meets its target.
disable-model-invocation: true
argument-hint: "[model, data or verifier, and the behaviour to change]"
---

# Post-train a model

Outcome: a tuned model that meets its target on untouched tests and beats prompting the same model. This prevents clean-looking runs that learn the wrong tokens or exploit the verifier.

**Short path:** for a demo or learning run on a small open model, open the method's reference, do step 3 and one capped run, then stop. Ask before spending or uploading data, and report the token check in your reply. Steps 1, 2, 5 and 6 are skipped; claim no improvement.

## 1. Show that tuning is the right lever

Start the **run record**, beside the training code:

```
Baseline: best prompted model, score on n cases, prompt version
Failures: label -> count, or the measured cost or latency gap
Target: score; regression, safety, cost and latency limits
Route: method; dated page showing new jobs accepted; weight export path
Data: version, split sizes, licence or terms for this use
Token check: lengths, truncated share, template diff, mask, overfit
Method checks: what the reference asks for
Budget: cap for pilots, main run, reruns; approved by
Runs: config, commit, seed, cost, validation score; failed runs too
Result: baseline vs base vs tuned, per suite; checkpoint; known gaps
```

Read the decision, failure table and data record if they exist. No frozen eval: call `build-evals`. No scored, seriously revised prompt: call `choose-approach`. Unlabelled failures: call `error-analysis`.

| Dominant failure | Lever | Open |
|---|---|---|
| Missing or changing facts | Stop; suggest `/build-retrieval`. Tuning can increase hallucination | |
| Format, style or a demonstrable skill | SFT | [sft.md](references/sft.md) |
| Relative preference, such as tone | DPO; it will not teach a missing skill | [sft.md](references/sft.md) |
| Checkable skill the model sometimes gets right | RL with a verifier | [rl-with-verifiers.md](references/rl-with-verifiers.md) |
| Larger model is good but too slow or costly | Distillation | [distillation.md](references/distillation.md) |

**Done when** the first three record lines are filled and the lever follows from the Failures line, or you stopped and named the cheaper option. If overridden, record it and continue.

## 2. Confirm the route and the budget

Several hosted services have closed. Before using one, open [current-facts.md](references/current-facts.md), then the vendor's live tuning and deprecations pages. Prefer exportable weights, or tell the user the model dies with its base.

Data not split, deduplicated and licensed: suggest `/prepare-dataset`. Ask before uploading data or spending, and state the cap.

**Done when** the route, data and budget lines are filled and any upload or spend is approved.

## 3. Prove which tokens are trained

Repeat when the model, data, template or trainer changes. Print the trainer's defaults.

1. **Length.** Tokenize after templating and set the maximum length from the distribution. Cutting the end removes the answer and stop token.
2. **Template.** Diff the same conversations rendered through the training and serving templates, including multi-turn, tools and reasoning if used. Reasoning and stop tokens must survive.
3. **Mask.** Print which tokens carry loss in a batch taken just before the model call: only the intended assistant tokens, end-of-turn included. For DPO, inspect chosen and rejected separately. For RL, tool output carries no policy loss.
4. **Overfit.** For SFT, train on a handful of examples until the served model reproduces them and stops by itself. For DPO or RL, check that the margin or reward rises on a few prompts (judgement). For RL, first finish sections 1 and 2 of its reference, sandbox included.

**Done when** the token check line holds observed passes. Accept "not verifiable" only where the service or environment prevents a check, and tell the user before step 4; on a hosted service, still overfit in a small approved job. If a failure cannot be fixed, record "drop" and go to step 6.

## 4. Pilot, then run

Call `run-ml-experiment` for its steps 2 to 4 and rerun advice only, on validation data. Record results here, reuse step 3's checks, and save the test set for step 5. Also:

- Take starting values and stop rules from the reference.
- Turn on held-out evaluation. Score **generated outputs**, not only loss.
- Pilot small, under a hard spend limit. If the held-out score is flat, fix data or method before scaling.

**Done when** every run is in the record, the Method checks line is filled, and a checkpoint was chosen on validation data. If none qualified, skip the test, record "drop" and go to step 6.

## 5. Judge the artifact you will ship

Run the final test once, on the exact artifact, quantization, template and sampling to be served. Compare the prompted baseline, untuned base (prompted, for distillation) and tuned model on:

- the target task;
- general abilities the product relies on;
- safety and refusals in the deployed setting, since harmless data can erode safety.

Report uncertainty. For RL or distillation, add a tuned SFT comparison or note the gap.

**Done when** each suite is reported for each model, or marked "not measured" with a reason, and the verdict is ship, iterate or drop. Judge against the step 1 target:

- **Distillation**: the student meets the quality, cost and latency targets and beats the prompted student, not necessarily the teacher.
- **Other methods**: recommend the prompted baseline unless tuning beats it within the limits.
- **Iterate** returns to step 4, or becomes drop once the budget is spent. For a regression, mix in general data, stop earlier, or distil from the original model. Retest on fresh cases or disclose reuse.

## 6. Hand on

Store the weights with the base revision, tokenizer, template, data version and config. Ask before publishing weights anywhere. Suggest `/serve-model`, then `/release-ai-change`.

**Done when** another person could reload the model from the record, or it is dropped with a reason.

## Teach

Before showing the first masked batch in step 3, ask once: "The loss is falling smoothly. Which tokens is the model learning to predict?" Then show the printed mask. Skipping is free; on "just ship", ask nothing.

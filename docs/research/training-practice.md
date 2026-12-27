# training-practice

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Good training practice is an ordering discipline: inspect data, build a trusted eval and dumb baselines, prove the pipeline with cheap falsification tests, overfit, regularize, tune, then scale. Strongest operational sources: Karpathy's recipe (2019), Google's Tuning Playbook, Hugging Face's Smol Training Playbook (2025) and PyTorch docs. Recurring lesson: serious bugs do not crash. SmolLM3 lost about 1T tokens of training to a shared tensor-parallel seed while its loss curve looked fine, and Transformers' Trainer mis-normalized gradient-accumulation loss until October 2024. Fair comparison requires retuning nuisance hyperparameters and measuring run-to-run variance; no source gives a universal seed count. Budget beyond the main run: SmolLM3's ablations, reset and debugging added about 58%. Chinchilla is contested in its details and ignores inference cost. Scale distribution only when forced: single GPU, DDP, FSDP2, then tensor/pipeline parallelism. Caveats: many thresholds are expert practice rather than controlled evidence. Pages were read through an extraction model, so re-check quotes before publishing. Several papers were read only as abstracts, and the Smol playbook was read partially, from a third-party copy.

## Findings

### 1. [strong] [not checked]

Karpathy's recipe orders cheap falsification tests before real training: correct loss at init (-log(1/n_classes) for softmax), an input-independent baseline with zeroed inputs, overfitting as few as two examples to minimum loss, and a gradient check that the loss on example i yields non-zero gradient only on input i.

- Rule: Implement these four as automated tests and block full training until all pass. Inspect tensors immediately before the model call, not in the dataset class.
- Source: https://karpathy.github.io/2019/04/25/recipe/ (2019-04-25)

### 2. [moderate] [not checked]

The recipe separates overfitting from regularizing: first get a model large enough to overfit by training loss, with augmentation and LR decay off, then regularize, starting with more real data. It suggests Adam at 3e-4 as an early default.

- Rule: If training loss is unacceptable, do not add regularization; fix bugs, capacity or optimization. Add one signal at a time with a predicted gain. Treat 3e-4 as a starting point, not a tuned value.
- Source: https://karpathy.github.io/2019/04/25/recipe/ (2019-04-25)

### 3. [strong] [not checked]

The Tuning Playbook classes hyperparameters per experiment as scientific (being measured), nuisance (must be retuned for fairness, usually including learning rate) or fixed (limits the conclusion). The same name under two optimizers is a different hyperparameter.

- Rule: Before each study write the question and label every hyperparameter. Never compare optimizers or architectures at one shared learning rate; compare each at its own tuned best.
- Source: https://raw.githubusercontent.com/google-research/tuning_playbook/main/README.md (undated page, read 2026-12-26)

### 4. [moderate] [CONFIRMED]

The playbook says batch size governs training speed and should not be tuned for validation performance. Throughput should roughly double per doubling of batch size, otherwise there is a bottleneck. Changing it requires retuning optimizer and regularization settings.

- Rule: Benchmark powers of two for a few steps, stop where throughput plateaus, fix the batch size early, and retune if it changes. Use gradient accumulation only for memory limits, since it adds no throughput.
- Source: https://raw.githubusercontent.com/google-research/tuning_playbook/main/README.md (undated page, read 2026-12-26)

### 5. [moderate] [CORRECTED]

Tuning Playbook run-length rules: never tune max_train_steps within a study. Best checkpoint always in the first 10% means the limit is far too high; consistently in the last 25% means consider training longer and retuning decay. Runs at about 10% of production length can answer many questions, but LR schedules are unlikely to transfer.

**Corrected by fact-check, use this instead:** All supported except the ending. The playbook says LR schedules are 'unlikely to transfer perfectly', which is weaker than unlikely to transfer. Corrected ending: 'but LR schedules are unlikely to transfer perfectly; warmup length and initialization very likely do.'

- Rule: Fix steps per study, checkpoint often and select the best afterwards. When compute-bound, use one round of short runs and then very few long runs, and re-decide the LR schedule at full length.
- Source: https://raw.githubusercontent.com/google-research/tuning_playbook/main/README.md (undated page, read 2026-12-26)

### 6. [moderate] [CONFIRMED]

The playbook scales Adam tuning to budget: under 10 trials tune only the learning rate; 10-25 add beta1; 25+ add epsilon; substantially more add beta2. It prefers quasi-random search for exploration and Bayesian optimization for exploitation.

- Rule: Choose the search space from the trial budget. If the best point is near a boundary, expand the space and rerun before drawing any conclusion.
- Source: https://raw.githubusercontent.com/google-research/tuning_playbook/main/README.md (undated page, read 2026-12-26)

### 7. [moderate] [CONFIRMED]

Playbook instability procedure: run about 500 steps at 2x the current best LR, evaluating every step, and log the full gradient L2 norm. Warmup suits early instability; clipping suits early or mid-training instability, starting at the 90th percentile of unclipped norms. Clipping over 50% of updates is extremely aggressive. Lowering the LR to dodge instability is a last resort.

- Rule: Classify instability as early or mid-run before choosing a fix. Log the fraction of clipped steps; above 50%, reduce the LR instead of clipping harder.
- Source: https://raw.githubusercontent.com/google-research/tuning_playbook/main/README.md (undated page, read 2026-12-26)

### 8. [strong] [not checked]

Bouthillier et al. find that data sampling, initialization and hyperparameter choice all substantially affect benchmark results, and that randomizing more variation sources improves an imperfect estimator, with a reported 51x compute saving over the ideal approach. (Abstract read.)

- Rule: When estimating uncertainty, vary the data split or order along with the init seed. Report the spread and adopt a change only if its gain exceeds rerun variance. Do not claim a universal minimum seed count.
- Source: https://arxiv.org/abs/2103.03098 (2021-03-01)

### 9. [strong] [CONFIRMED]

Kapoor and Narayanan's survey found leakage errors across 17 fields affecting 329 papers. In their civil-war-prediction case study, corrected complex models gave no meaningful gain over decades-old logistic regression. (Abstract read.)

- Rule: Always include a tuned simple baseline. Treat a large unexpected win as suspected leakage, and audit split, duplicates, preprocessing fit and feature timing before celebrating.
- Source: https://arxiv.org/abs/2207.07048 (2022-07-14)

### 10. [strong] [not checked]

Transformers' Trainer averaged per-micro-batch mean losses under gradient accumulation, which is wrong for token-level tasks when non-padding token counts differ. The fix sums token losses and divides by the non-padding count across all accumulated batches.

- Rule: For any custom loss or trainer, test that one large batch and N unequal-length micro-batches give matching loss and gradients within tolerance. Do not assume other trainers inherited the fix.
- Source: https://www.huggingface.co/blog/gradient_accumulation (2024-10-16)

### 11. [strong] [CONFIRMED]

SmolLM3's first run trained about 1T tokens with all tensor-parallel ranks sharing one seed, correlating init across shards. The loss curve looked fine; the bug surfaced because the 3B model scored below the older 1.7B at the same training point, and was isolated by training a 1.7B with and without TP.

- Rule: Run downstream evals on early checkpoints against a reference model at equal tokens. Before a long run, compare a small model with and without each new parallelism mode.
- Source: https://gist.github.com/jph00/3c97a2c6c5075c4e7b98faae634b033a (2025 (third-party copy of the HF playbook))

### 12. [moderate] [CORRECTED]

The Smol playbook's compute plan was 276,480 GPU-hours for the main run and 161,280 for ablations, reset and debugging, about 58% extra. Its core rule is never to change anything untested; equal quality is acceptable if speed, memory or stability improves.

**Corrected by fact-check, use this instead:** GPU-hour figures and 58% are right (384 GPUs x 30 days; 161,280 = 69,120 + 46,080 + 46,080). The rule is 'never change anything unless you've tested that it helps'. A change may be accepted for speed, memory or stability even with a small quality loss, provided it is within your stated tolerance, not only at equal quality.

- Rule: Give ablations and failures explicit budget lines; do not commit the whole allocation to the main run. Ablate one change at a time, fold wins into the baseline and retest. The 58% is one project's figure, not a constant.
- Source: https://gist.github.com/jph00/3c97a2c6c5075c4e7b98faae634b033a (2025 (third-party copy of the HF playbook))

### 13. [moderate] [not checked]

The Smol playbook warns that loss alone can mislead for data changes and is not directly comparable across tokenizers. Good ablation evals improve monotonically, have low seed noise, score above random early and rank models stably; SIQA was dropped as too noisy.

- Rule: Qualify each eval on these four properties before using it to decide an ablation. Never compare raw per-token loss across different tokenizers.
- Source: https://gist.github.com/jph00/3c97a2c6c5075c4e7b98faae634b033a (2025 (third-party copy of the HF playbook))

### 14. [contested] [CONFIRMED]

Chinchilla (over 400 models) concluded that parameters and tokens should scale equally for a fixed training budget. A replication attempt found the paper's third, parametric estimate poorly fitted, with implausibly narrow confidence intervals, but its re-derivation agrees with the other two methods. (Abstracts read.)

- Rule: Use compute-optimal scaling for a first estimate, not a precise prescription. Do not copy the original parametric coefficients without checking the replication; fit small runs on your own data before a large spend.
- Source: https://arxiv.org/abs/2404.10102 (2024-05-15 (v2))

### 15. [moderate] [not checked]

Chinchilla-style laws omit inference cost. Sardana et al. recommend training smaller and longer than Chinchilla-optimal at substantial demand (about 1B requests cited), validated with 47 models. (Abstract read.)

- Rule: Estimate lifetime inference volume before picking model size. If demand is high, compare a smaller model trained on more tokens on total cost.
- Source: https://arxiv.org/abs/2401.00448 (2025-04-14 (v3))

### 16. [strong] [not checked]

PyTorch's overview recommends DDP when the model fits on one GPU and you want speed, FSDP2 when it does not fit, and tensor and/or pipeline parallelism on reaching FSDP2 scaling limits; torchrun launches multi-node jobs.

- Rule: Record the measured constraint (memory or throughput) that forces each step up this ladder. Do not adopt tensor or pipeline parallelism before showing that FSDP2 stops scaling.
- Source: https://docs.pytorch.org/tutorials/beginner/dist_overview.html (last updated 2025-07-20)

### 17. [strong] [CONFIRMED]

Hugging Face docs itemize mixed-precision Adam training at 6 bytes per parameter for weights, 8 for optimizer states and 4 for gradients, which sums to 18 before activations. Activations grow with batch size, sequence length, depth and hidden size.

- Rule: Estimate full-training memory as 18 bytes x parameters plus activations, then measure peak memory at the longest sequence. Recompute for pure-bf16, 8-bit optimizers or LoRA, where this sum does not apply.
- Source: https://huggingface.co/docs/transformers/main/en/model_memory_anatomy (live docs, read 2026-12-26)

### 18. [strong] [not checked]

PyTorch does not guarantee full reproducibility across releases, commits or platforms, and CPU and GPU can differ with the same seed. NumPy Generator objects ignore the global seed, and DataLoader workers need worker_init_fn plus a seeded generator. Deterministic ops are often slower.

- Rule: Use deterministic mode for debugging and regression tests; for research claims require statistical reproducibility over reruns. Record the code commit, data version, config, seeds, library versions and hardware per run.
- Source: https://docs.pytorch.org/docs/2.16/notes/randomness.html (PyTorch 2.16 docs)

## Failure modes

- Plausible loss curve hides a serious bug: SmolLM3's shared tensor-parallel seed was caught by downstream evals, not loss.
- Mean-of-means loss under gradient accumulation when micro-batches have unequal token counts.
- Comparing a tuned new method with an untuned baseline, or two optimizers at one shared learning rate.
- Declaring a win from a single seed or a lucky search trial.
- Leakage or duplicates across splits making a complex model look better than a simple one.
- Adding regularization before the model can fit the training set.
- Best hyperparameter sits on the search boundary and is reported as the optimum.
- Carrying an LR schedule tuned on short runs into a long run.
- Throughput decay after launch: SmolLM3 hit shared storage evicting shards mid-run, then a dataloader index that grew with step count.
- Unshuffled sequences: one long, poor-quality file filled a batch and produced noisy loss.
- Loss divergence: OPT-175B correlated it with the loss scalar crashing to 0 and activation-norm spikes, and recovered by lowering the LR and restarting from an earlier checkpoint.
- Hardware loss at scale: OPT-175B reported at least 35 manual restarts and over 100 hosts cycled out in about two months.
- Resuming with weights only, losing optimizer state.

## Skill ideas

### prove-the-training-loop (foundation)

Fixes: Agents launch full training on a silently broken pipeline and then tune hyperparameters around the bug.

- Read a sample of raw examples by hand; check duplicates, label noise, imbalance and outliers.
- Fix the seed; turn off augmentation and LR decay.
- Assert initial loss is near the theoretical value; set the final bias from target statistics.
- Decode and view tensors immediately before the model call.
- Assert that loss on example i gives gradient only on input i.
- Overfit two to a few examples to minimum loss and confirm predictions match labels.
- Train with zeroed inputs; real inputs must do better.
- If accumulating gradients, assert parity with one large batch using unequal-length sequences.
- Add a simple tuned baseline and, where feasible, a human score.

Done when: Every check exists as a runnable test with its observed value recorded, all pass, and the real model beats the zero-input and simple baselines on the held-out set.

### design-training-experiment (practitioner)

Fixes: Unfair or noise-level comparisons reported as improvements.

- Write one question and the decision it will change.
- Label hyperparameters scientific, nuisance or fixed; state the caveat each fixed one creates.
- Set the Adam search space by budget: under 10 trials LR only; 10-25 add beta1; 25+ add epsilon.
- Use quasi-random search and the same step count for all trials.
- Expand the space if the best point is near a boundary.
- Check where the best checkpoint falls: first 10% means shorten; last 25% means consider lengthening.
- Rerun the baseline and the winner, varying seed and data order or split.
- Adopt only if the gain exceeds rerun variance and justifies the added complexity.
- Log commit, data version, config, seeds, environment and outcome, including failed runs.

Done when: A record shows the question, labelled hyperparameters, all trials, a non-boundary optimum, the rerun spread for baseline and candidate, and an adopt or reject decision.

### diagnose-training-run (advanced)

Fixes: Random knob-twisting when loss spikes, diverges, plateaus or throughput drops.

- Preserve the checkpoint, logs and batch ids before changing anything.
- Classify: fails to fit, early instability, mid-run spike, eval gap, or throughput drop.
- Fails to fit: return to the pipeline tests before regularizing.
- Early instability: probe about 500 steps at 2x LR; try warmup.
- Mid-run: inspect gradient norms and the offending batches; clip from the 90th percentile; if over 50% of steps clip, lower the LR.
- Spike: continue if loss returns to trend; otherwise rewind, skip the bad batches or temporarily tighten clipping.
- Eval gap with normal loss: compare a small model with and without the newest untested component.
- Throughput: reproduce on one node to separate hardware from software, then check storage latency and the dataloader.
- Change one variable per test.

Done when: The cause is reproduced by toggling one factor, the fix removes the symptom from the same checkpoint or a small repro, and a regression check or alert is added.

### plan-training-compute (expert)

Fixes: Training when it is unnecessary, wrong model size, premature distributed complexity, and no budget for ablations or failures.

- Show that prompting, tools and post-training an existing model miss the target before pretraining.
- Start from a proven architecture near the target size.
- Estimate memory: 18 bytes per parameter plus activations for mixed-precision Adam; adjust for other setups.
- Use scaling laws for a first estimate; include lifetime inference demand; confirm with small runs.
- Climb only when measured limits force it: one GPU, DDP, FSDP2, then tensor/pipeline parallelism.
- Budget ablations, debugging and restarts separately from the main run.
- Test each parallelism mode against a run without it on a small model.
- Rehearse kill-and-resume, restoring weights, optimizer, scheduler, RNG and data position.
- Set throughput, gradient-norm and early-checkpoint eval alerts with a reference model.

Done when: The plan has a train-or-not justification, memory and GPU-hour estimates checked against a measured short run, a contingency line, a passed kill-and-resume test and written abort criteria.

## Best sources

- [A Recipe for Training Neural Networks (Karpathy)](https://karpathy.github.io/2019/04/25/recipe/): Best ordered list of cheap checks for silent bugs. Expert practice, 2019.
- [Deep Learning Tuning Playbook (Google Research)](https://raw.githubusercontent.com/google-research/tuning_playbook/main/README.md): Most explicit thresholds for study design, run length, warmup and clipping.
- [The Smol Training Playbook (Hugging Face; third-party gist copy)](https://gist.github.com/jph00/3c97a2c6c5075c4e7b98faae634b033a): First-party account of a real 3B pretraining run with budget, ablations and failures. Cite the original at huggingfacetb-smol-training-playbook.hf.space after checking it.
- [PyTorch Reproducibility notes (2.16)](https://docs.pytorch.org/docs/2.16/notes/randomness.html): Authoritative limits of determinism and correct DataLoader seeding.
- [PyTorch Distributed Overview](https://docs.pytorch.org/tutorials/beginner/dist_overview.html): Official DDP to FSDP2 to TP/PP decision ladder.
- [PyTorch Performance Tuning Guide](https://docs.pytorch.org/tutorials/recipes/recipes/tuning_guide.html): Practical throughput checklist: workers, sync points, AMP, no_sync for accumulation.
- [OPT: Open Pre-trained Transformer Language Models](https://ar5iv.labs.arxiv.org/html/2205.01068): Candid record of restarts, divergence signals and mid-run fixes at 175B.
- [Fixing Gradient Accumulation (Hugging Face)](https://www.huggingface.co/blog/gradient_accumulation): Vendor's own account of a silent loss bug in a widely used trainer.
- [Accounting for Variance in Machine Learning Benchmarks](https://arxiv.org/abs/2103.03098): Evidence that varying only the init seed is not enough.

## Not found or not confirmed

- A sourced universal minimum number of seeds; the Tuning Playbook says rerun N times without giving N.
- Official confirmation that FSDP1 is deprecated and in which version: the PyTorch FSDP page came back empty. Third-party search results say 2.11; unverified.
- The full Smol playbook pre-flight checklist and infrastructure chapter; only characters 0-100k and 230k-330k of about 543k were read, and the hosted original was not opened.
- Full texts of Chinchilla, its replication, the inference-adjusted scaling paper, the variance paper and the leakage paper; only abstract pages were read, so no fitted coefficients are given.
- The Llama 3 paper's interruption statistics: seen only in search results, so left out of the findings.
- The Hugging Face multi-GPU strategy selection table: the fetched output was truncated.
- Experiment-tracking tools (MLflow, Weights & Biases and similar): not researched. The run-record fields are synthesis, not a vendor recommendation.
- A primary source for restoring scheduler, RNG and data position on resume: the PyTorch page read covers model and optimizer state plus optional epoch and loss, so the rest is engineering judgement.
- TPU, JAX and other accelerator-specific guidance: not researched.

# Compute planning

Use before renting hardware, going multi-GPU, or starting a run too costly to repeat. Put the plan in the record under `Cap` and `Runs`.

## Decide whether to train at all

Pretraining needs a recorded miss from prompting, tools and tuning an existing model. If none exists, call `choose-approach`. Otherwise start from a proven architecture near the target size.

## Estimate, then measure

1. **Memory**: full training with mixed-precision Adam takes about 18 bytes per parameter (weights 6, optimizer 8, gradients 4) **plus activations**. A 7B model needs about 126 GB before activations. The sum does not hold for pure bf16, 8-bit optimizers or LoRA. Measure peak memory at the longest sequence.
2. **Batch size**: time powers of two for a few steps. Stop where throughput stops nearly doubling. Gradient accumulation solves a memory limit; it adds no throughput. Choose it for speed, not quality, and retune optimizer and regularization if it changes.
3. **Time and cost**: extrapolate from measured steady-state throughput, including evaluation and checkpoint time. Get the hourly price live.
4. **Model size**: scaling laws give a first estimate only. They ignore serving cost, so with heavy expected use, also price a smaller model trained on more data. Fit a few small runs on your own data before a large spend, and write the predicted final loss before the main run.

## Budget more than the main run

Give ablations, debugging, reruns and restarts their own lines. SmolLM3 planned 276,480 GPU-hours for the main run and 161,280 for the rest, about 58% extra. That is one project's figure, not a constant.

When compute is tight, use many short runs, then very few long ones. Runs of about 10% of full length can answer many questions, but confirm the winner at full length. Warmup and initialization usually carry over; learning-rate schedules do not transfer perfectly, so decide the schedule again at full length.

Size the Adam search to the trial budget:

| Trials per arm | Tune |
|---|---|
| Under 10 | Learning rate |
| 10 to 25 | Add beta1 |
| 25 or more | Add epsilon |
| Far more | Add beta2 |

Use quasi-random search to explore, and Bayesian optimization only once the range is settled.

## Add hardware only when a measurement forces it

| Step | Take it when |
|---|---|
| One GPU | Default |
| Data parallel (DDP in PyTorch) | The model fits on one GPU and runs are too slow |
| Sharded (FSDP2) | The model does not fit on one GPU |
| Tensor or pipeline parallel | Sharding has measurably stopped scaling |

Write down the memory or throughput number behind each step. Before the long run, train a small model with and without each new parallelism mode and compare a downstream metric; loss alone can look fine.

## Gate the long run

Ask the user to approve the cost and cap before anything is billed. Then confirm:

- [ ] Every check in [training-checks.md](training-checks.md) passes on this exact code and hardware.
- [ ] Kill the job and resume it. Loss continues as in an uninterrupted run. Restore weights, optimizer, scheduler, random state, data position and, if used, the loss scaler.
- [ ] Checkpoints land in storage that outlives the machine, and one has been loaded back.
- [ ] A hard stop exists outside the training code: a job time limit or spend limit.
- [ ] Alerts cover throughput, gradient norm and early-checkpoint scores against a reference.
- [ ] Abort rules are written as numbers, with who decides.
- [ ] Machines shut down when the job ends or crashes.

If the user declines the spend, record the plan with the verdict "cannot tell" and the cheapest pilot that would inform it.

## Sources

- https://huggingface.co/docs/transformers/main/en/model_memory_anatomy
- https://github.com/google-research/tuning_playbook
- https://gist.github.com/jph00/3c97a2c6c5075c4e7b98faae634b033a (copy of the Smol Training Playbook)
- https://docs.pytorch.org/tutorials/beginner/dist_overview.html
- https://arxiv.org/abs/2404.10102 (Chinchilla replication)
- https://arxiv.org/abs/2401.00448 (scaling with inference cost)

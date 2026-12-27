# Training checks

Part 1 proves the loop before a full run. Part 2 diagnoses a run that went wrong. Write observed values in the record's `Checks` line.

- [Prove the loop](#prove-the-loop)
- [Watch the full run](#watch-the-full-run)
- [Diagnose a bad run](#diagnose-a-bad-run)

## Prove the loop

Use toy inputs on CPU where possible, a fixed seed, and no augmentation, dropout or learning-rate decay. Make each check a runnable test.

| Check | Pass | Does not apply, or misleads |
|---|---|---|
| **Input view**: decode the exact tensors passed to the model, with labels and masks | A person can read the example and agree with the label | Viewing the dataset class instead misses collation, padding and shift bugs |
| **Initial loss** | Near `ln(classes)` for softmax with diffuse outputs. If the final bias is set from class frequencies, near the entropy of those frequencies | Pretrained heads; adjust for label smoothing or loss weights |
| **Independence**: backpropagate the loss of example `i` only | Non-zero gradient on input `i`, zero on all others | Batch normalization mixes examples in training mode; use eval mode. For a causal model, also check that the loss at position `t` has zero gradient on later inputs |
| **Tiny overfit**: 2 to 20 examples | Loss reaches its minimum and predictions equal labels | A pass does not prove correctness: a model can memorize corrupted inputs |
| **Zeroed inputs**: train the same model with inputs blanked | Real inputs clearly win on validation | If not, the model ignores its input or the features carry no signal |
| **Accumulation parity**: one large batch against several micro-batches with **unequal** token counts | Loss and gradients match within tolerance | Turn off dropout and batch normalization first |

For parity, sum token losses and divide by the total non-padding tokens across all micro-batches. Averaging each micro-batch's mean is wrong when counts differ; a widely used trainer had this bug until October 2024. Averaging gradients across devices raises the same question, so test it with uneven devices.

Gradient-check only backward code you wrote: double precision, centered differences, dropout off. Relative error above 1e-2 is probably a bug; 1e-7 or less is good. Error grows with depth.

Order after that: get a model big enough to fit the training set, **then** regularize, starting with more real data. If training loss is poor, regularization cannot help.

## Watch the full run

- Log the unclipped gradient norm, fraction of clipped steps, learning rate, throughput, and batch IDs.
- Run the real downstream metric on early checkpoints against a reference model at equal data seen. SmolLM3 lost about 1T tokens of training to a shared seed across tensor-parallel ranks while its loss looked normal; a downstream comparison exposed it.
- Fix the step count within a study, checkpoint often, and pick the best checkpoint on validation afterwards. Best always in the first 10%: runs are far too long. Consistently in the last 25%: consider longer runs and retune the decay.
- Raw per-token loss is not comparable across tokenizers, and can mislead when the training data changes.

## Diagnose a bad run

Save the checkpoint, logs and batch IDs before changing anything. Classify first, then change one thing per test.

| Symptom | Do |
|---|---|
| Cannot fit the training set | Return to the checks above, then capacity and learning rate. Add no regularization |
| Trains, but validation is poor | Check split mismatch and train/eval mode differences first, then more data, then regularization |
| Unstable in the first steps | Probe about 500 steps at 2x the best learning rate, logging gradient norm; add or lengthen warmup |
| Unstable mid-run | Inspect gradient norms and the batches at the spike. Clip from the 90th percentile of unclipped norms. If over 50% of steps are clipped, lower the learning rate instead of clipping harder |
| Single loss spike | Continue if it returns to trend. If not, rewind to an earlier checkpoint and skip the bad batches or tighten clipping for a while |
| Loss normal, real metric low | Compare a small model with and without the newest component, such as a parallelism mode |
| Loss noisy in patches | Check shuffling: one long, poor file can fill whole batches |
| Throughput falls | Reproduce on one node, then check storage latency and dataloader work that grows with step count |
| Same seed, different result | Seed NumPy `Generator` objects and dataloader workers separately from the global seed. Exact repeatability across versions or hardware is not guaranteed, so use deterministic mode only to debug |

Log and explain every anomaly, including speed changes, before the next run.

**Resolved when** toggling one factor brings the symptom back, the fix removes it from the same checkpoint or a small repro, and a check or alert now covers it.

## Sources

- https://karpathy.github.io/2019/04/25/recipe/
- https://github.com/google-research/tuning_playbook
- https://cs231n.github.io/neural-networks-3/ (gradient checks)
- https://www.huggingface.co/blog/gradient_accumulation
- https://gist.github.com/jph00/3c97a2c6c5075c4e7b98faae634b033a (copy of the Smol Training Playbook)
- https://ar5iv.labs.arxiv.org/html/2205.01068 (OPT-175B divergence and restarts)
- https://docs.pytorch.org/docs/2.16/notes/randomness.html
- https://amid.fish/reproducing-deep-rl

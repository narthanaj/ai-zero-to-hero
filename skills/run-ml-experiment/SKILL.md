---
name: run-ml-experiment
description: Trains or compares predictive and neural models so results can be trusted. Use when training a non-LLM model, choosing between trained predictive models or their hyperparameters, setting a decision cutoff, backtesting a forecast, diagnosing a bad training run, sizing compute, or reproducing a paper.
---

# Run an ML experiment

Outcome: a verdict that survives a rerun, and a **run record** showing why. This prevents silent bugs, unfair baselines, and noise reported as a gain.

On every path, agree a compute cap first. Ask before any paid or shared-cluster run, exceeding the cap, or overwriting a checkpoint or shared model.

**Short paths** skip steps 2 to 5. Fill Cap, Runs, Verdict and the record lines named, then go to step 6:

- **Quick look**: Question, Metric, Split. Fit one simple baseline and the model on the same split; the verdict is `exploratory`.
- **Cutoff for an existing model**: Question, Metric, Split, Cutoff. Follow [tabular-and-forecasting.md](references/tabular-and-forecasting.md), freeze the cutoff, then open the test set once.
- **Broken run**: Question, Metric, Checks. Follow [training-checks.md](references/training-checks.md) to its "Resolved when" condition.

**Reproducing a paper**: [reproducing-papers.md](references/reproducing-papers.md) replaces steps 3 to 5, and its contract replaces "Adopt if".

Suggest `/prepare-dataset` for raw data and `/post-train-model` for tuning a pretrained language model. To compare prompts or LLM systems, call `build-evals`.

## 1. Write the record before the first run

Keep it beside the code. Fill it down to "Cap", marking assumptions:

```
Question: one question, and the decision it changes
Prediction moment: what is known then; when the label arrives
Metric: one primary; limits on latency, cost
Split: rule, matched to use; test set locked at <path or hash>
Arms: baseline and candidate; the one thing that differs
Prediction: expected gain
Adopt if: smallest gain worth having; rerun count (judgement)
Cap: compute and spend, who approved
Cutoff: costs and owner, values compared, choice, reset trigger (if setting one)
Checks: each -> observed value, pass/fail/not applicable
Runs: ID -> arm, command, commit, data version, config, seed, environment, score, cost (failed runs too)
Verdict: adopt | reject | cannot tell | exploratory | resolved (cutoff set, run fixed); gain and interval, caveats
```

- Split as the model will be used: later rows to predict the future, whole groups for new users or sites, random only for independent rows.
- Make every choice on validation data. Open the test set once, after freezing. If it already guided choices, get fresh rows or call the result exploratory.

Open [compute-planning.md](references/compute-planning.md) before renting hardware, going multi-GPU, or starting a run too costly to repeat.

**Done when** the lines this path needs are filled before the first result, or the record says which results were already seen.

## 2. Prove the pipeline

- Read labelled rows **at the model's input**, after all transforms.
- Fit every transform and feature selector inside each training fold.
- Unless the data record has a shuffled-label score, shuffle training labels before all fitting, on a small model or subset if fitting is costly. A score clearly above chance means leakage. Check future information, duplicates and proxy features by name; this test misses them.

For a neural network, also run the "Prove the loop" checks in [training-checks.md](references/training-checks.md). Fix a failed check before touching any hyperparameter.

**Done when** every applicable check has an observed value and passes. One that cannot run becomes a caveat; if one stays failed, go to step 6 with "cannot tell".

## 3. Set baselines that could win

1. A constant, the current rule, or naive and seasonal naive for a forecast.
2. A tuned simple model: regularized linear, then boosted trees for tables.
3. The current production model, if one exists.

For tables, probabilities or forecasts, open [tabular-and-forecasting.md](references/tabular-and-forecasting.md). Open [current-facts.md](references/current-facts.md) before choosing a pretrained tabular model.

**Done when** each baseline has a validation score on the candidate's rows and metric, or a reason it is absent.

## 4. Compare fairly

Before searching, label every hyperparameter **scientific** (being compared), **nuisance** (retuned for each arm, usually including learning rate) or **fixed** (write the caveat it adds). For every arm:

- Same search budget, folds and step limit; one change at a time.
- If the best trial sits at the edge of its range, widen it and rerun.

**Done when** each arm has its best setting inside the range at equal budget and all trials are recorded, or hitting the cap is a caveat.

## 5. Test the gain against noise

1. Freeze both arms. Rerun baseline and winner with **fresh** seeds, varying data order or split too: the init seed alone understates noise. For a deterministic model, vary the split or backtest origin.
2. Open the test set once. Save per-row predictions and give the paired difference with an interval, resampling whole groups when rows share a user, document or period.

Then decide:

- **Adopt**: the interval is above zero (positive means better), and the gain clears both the rerun spread and the "Adopt if" line.
- **Reject**: the whole interval is below the "Adopt if" line.
- **Cannot tell**: anything else. Name the missing evidence.

Keep the simpler arm unless the verdict is adopt. Treat a surprise win as suspected leakage: return to step 2.

**Done when** both arms have rerun results and a paired test difference, or the verdict is "cannot tell".

## 6. Report only what was shown

- Build tables from result files by script. For each number, confirm run, arm, metric, aggregation and split.
- Report all runs, trial count, how the winner was picked and compute.
- Limit the claim to what was tested. An offline gain justifies only a live test; suggest `/release-ai-change`.

**Done when** the lines this path needs are complete, every reported number names its run, and the verdict follows step 5, the paper contract or the short path taken. An unfinished cutoff or fix is "cannot tell".

## Teach

Before showing the step 5 reruns, ask once: "The candidate won the search. How much of that gain will survive fresh seeds and splits?" Then reveal both. Skipping is free; on "just ship", ask nothing.

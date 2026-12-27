---
name: prepare-dataset
description: Turn raw data into a training or evaluation dataset with leak-free splits, consistent labels, accounted-for filters and traced licences.
disable-model-invocation: true
argument-hint: "[data location and what it is for]"
---

# Prepare a dataset

Outcome: a versioned dataset, plus a **data record** showing where each row came from, why rows were removed and why the test split is honest. This prevents leakage, inconsistent labels and silent losses.

**Small or throwaway set** (a demo, or a few eval cases you wrote)? Do step 1 in three lines, check exact duplicates across splits, and stop. This skips steps 2 to 6. For graders, call `build-evals`.

Write every output to a new location; quarantine rows instead of deleting them. Ask before sending data to an outside service, including an LLM labeller, and before any paid run.

## 1. State the use and the sources

Start the data record beside the pipeline code:

```
Use: decision or model served; what one row is
Prediction moment: what is known then
Sources: each -> URL or system, owner, retrieved, licence + evidence, consent/personal data, hash
Observed: problems with row IDs; candidate group keys; late fields
Splits: rule, group key, cutoff, similarity method + threshold, overlap found and left, removed test IDs
Leakage: six sentences from step 3; shuffled-label score; pending or not run, with reason
Filters: per rule -> rows in, removed, share, sample verdict
Labels: guideline version, who or what labelled, agreement, n
Version: hash or tag, build command, code commit, rebuild result
Known gaps
```

Quarantine sources with unknown permission and tell the user. Open [provenance.md](references/provenance.md) for anything scraped, personal, synthetic, model-generated, user-contributed or from a hub.

**Done when** every source has a filled line, or is quarantined with a reason.

## 2. Look at raw rows

Before writing any rule, read a random sample plus the shortest, longest and most repeated.

**Done when** the record lists problems with row IDs, group keys (user, document, repo, site, session) and fields recorded after the prediction moment, or says none were found.

## 3. Split before anything is fitted

| Situation | Split |
|---|---|
| Predicts the future | Train up to a cutoff, test after it |
| Must work on new users, documents or sites | Whole groups on one side |
| Both | Later rows from unseen groups |
| Rows truly independent | Random, stratified if classes are rare |
| Evaluation set only | None; compare with known training, tuning and prompt-example data, or record "no accessible training data" |

1. Cluster exact and near duplicates across **all** rows, join clusters that share a group key, then assign each unit to one split and save the assignment. Open [pipelines.md](references/pipelines.md) for the near-duplicate method.
2. When a unit straddles a time cutoff or fixed test set, remove its rows from train and keep the test.
3. Join features by when a value became visible to the live system.
4. Fit every transform, feature selector and learned filter on train only.
5. Keep the test split at natural prevalence.

Write one sentence on why each is absent: fitting before the split, duplicates across splits, shared groups, future information, a feature that stands in for the outcome, and a test set unlike the real population. If a model is cheap to fit, shuffle the labels **before** all fitting and rerun: a score clearly above chance means a leak. A pass covers only leaks through fitting.

No labels yet? Split by group, time or random, and mark the proxy-feature and shuffled-label checks pending.

**Done when** the overlap check reports zero shared units, lists accepted exceptions or says nothing was available to compare, and each of the six has a sentence, or is marked pending, not applicable with a reason, or an open risk.

## 4. Filter with an account of losses

Add one rule at a time. Log rows in, removed and share, by source, language or class. Before setting a threshold, read a random sample of **removed** rows (about 20, judgement).

Apply to the test split only the rules production also applies. Quarantine broken test rows and report the count.

Open [pipelines.md](references/pipelines.md) when the build has joins, is scheduled, feeds a live model, needs a contract or compares filters.

**Done when** rows in = rows kept + removed by each rule + quarantined, per source, and each rule has a sample verdict.

## 5. Make labels consistent

No labels needed? Write "no labelling" and go to step 6.

Decide whether the task is **prescriptive** (one right answer: disagreement means fix the guideline) or **descriptive** (people really differ: keep every annotator's label, no majority vote).

Write the guideline from problems the domain owner notes on real rows. Then two people label the same random sample independently, or one expert relabels a blind sample later. Open [labelling.md](references/labelling.md) before using several annotators or an LLM, inheriting labels, or correcting a test set.

Labels you write are model labels. Never present them as human truth.

**Done when** the guideline is versioned with the labels, or marked "unavailable" for inherited ones, and chance-corrected agreement is reported with its coefficient and n, or marked "not measured" with the reason.

## 6. Freeze and prove it

1. Finish the checks marked pending, or record each as not run with a reason.
2. Repeat the step 3 overlap check and step 4 arithmetic on the final files. Freeze the final test IDs in a file, listing any removed since assignment and why.
3. Rebuild from stored raw snapshots and cached labels and model outputs, with no external calls; for large data, rebuild one partition. Compare row counts and an order-independent content hash.

Report split sizes, largest filter loss, agreement and gaps. Runs pin this version, never "latest".

**Done when** the completed record is stored with the version and the rebuild matches, or its nondeterminism is named, or it is marked not run with the reason. If any check could not run, call the dataset provisional.

Next, with the data record: call `run-ml-experiment`, `build-evals` (eval set) or suggest `/post-train-model`.

## Teach

Just before showing the first overlap check, ask once: "You removed duplicates from the training set. Can the test score still be inflated?" Reveal it with the cross-split count. Skipping is free; on "just ship", ask nothing.

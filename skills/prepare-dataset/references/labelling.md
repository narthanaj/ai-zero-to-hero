# Labelling

Open before using several annotators, an LLM labeller, inherited labels, or an existing test set you suspect is wrong.

## Write the guideline from data

1. The domain owner reads diverse rows and writes free notes. For finding failure types in LLM output, practitioners suggest about 100 traces, continuing until new ones change nothing. That number is for discovery; it says nothing about how many labels to train on.
2. Group the notes into questions. Prefer binary questions with a named criterion. Split a 1-5 scale into several checks. For ranking candidates the best scale is contested; see `build-evals`.
3. Give each rule a clear yes, a clear no and a borderline example. Add `cannot tell` and `bad row` options so annotators are not forced to guess.
4. Put at the top: version, prescriptive or descriptive, what the label will be used for, and who decides disputes.

Default to one domain expert as owner. Add annotators for volume or because views really differ.

## Run a labelling round

1. Draw a random sample for the headline agreement figure. If rare classes are too few in it, draw a second, enriched sample, tag its rows, and report its per-class agreement separately: kappa depends on prevalence.
2. Annotators label the same rows independently. Hide model predictions and each other's answers, because a suggested label anchors people.
3. Store raw labels as `row_id, annotator_id, guideline_version, label, timestamp`. Derive the final label; do not overwrite the raw ones.
4. Measure agreement before discussion: Cohen's kappa for two annotators, Krippendorff's alpha for several or for missing labels. Report n, per-class agreement and the confusion pairs.
5. Prescriptive: discuss disagreements, change the **rule**, raise the version, then relabel the affected rows. Measure again on fresh rows, since agreement on rows already discussed is inflated.
6. Descriptive: keep the distribution. Train or score against it, and describe who the annotators were.

This pack has no verified cutoff for "good" agreement, so do not pass or fail a score by a fixed number. Read low agreement as a limit on what a model score on these labels can mean. When one class dominates, kappa can be low although raw agreement is high, so show both. If only one label value appears, kappa tells you nothing.

## Inherit existing labels

Record who or what labelled the rows, when, and any guideline found; otherwise write "guideline unavailable". Write a provisional guideline from the rows, then have a person relabel a random sample without seeing the existing labels. Report agreement between the two and read the disagreements. If nobody can relabel, write "not measured" and list it as a known gap.

## Decide whether an LLM may label

Resembling one human's labels is not enough. Use the alternative annotator test:

1. Take a **random** sample labelled independently by at least 3 people. 50-100 rows usually suffice; use 100-150 when epsilon is 0.1.
2. Fix the model, prompt and epsilon first. Suggested epsilon by who is being replaced: experts 0.2, skilled annotators 0.15, crowd 0.1.
3. Leave out each human in turn. Per row, check whether the LLM or that human agrees better with the remaining humans; ties count for both.
4. Test per human whether the LLM's advantage rate exceeds the human's minus epsilon: one-sided paired t-test, or Wilcoxon signed-rank below 30 rows. Correct with Benjamini-Yekutieli at 0.05.
5. The LLM passes if it wins against at least half the humans. Demand more for high-stakes use.

Develop the prompt on different rows from the test sample. Rerun after any model or prompt change. With fewer than 3 annotators, compare against the human labels you have, call the LLM labels **unvalidated**, and keep the test split human-labelled.

Passing does not make every use safe. In 37 replicated annotation tasks, LLM labels often produced wrong statistical conclusions, and agreement with humans did not predict which. If labels feed a statistical claim, fix the configuration in advance, report every configuration tried, treat results near the significance threshold as unsafe, and use human labels if a false positive would be costly.

LLM judges that score a system are a different job: call `build-evals`.

## Correct an existing test set

Widely used test sets contain label errors, and fixing them can change which model ranks first. Audit before choosing between close models.

1. Rank suspects with out-of-fold predictions (confident learning) or by where several models confidently disagree with the label.
2. Show people the row and guideline without revealing which label is current. In one audit of 10 test sets, only about half of the flagged rows were real errors, so do not delete or flip automatically.
3. Review a random sample of **unflagged** rows too. Otherwise you fix only errors your models can already see, which favours those models.
4. Publish a new version, rescore every compared model on it, and keep the old one.

## Sources

- https://hamel.dev/blog/posts/evals-faq/
- https://arxiv.org/html/2501.10970v4
- https://arxiv.org/html/2509.08825v2
- https://aclanthology.org/2022.naacl-main.13/
- https://arxiv.org/abs/2103.14749

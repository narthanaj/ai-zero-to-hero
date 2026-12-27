# data-engineering-ml

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

The highest-value rules for AI data work concern order and gates, not tools. Split before any fit, dedupe across splits, and test on data later than training. Choose a prescriptive or descriptive labeling paradigm before hiring annotators. Validate LLM labels against humans: high agreement does not guarantee valid downstream conclusions. Keep real data when adding synthetic data. Treat public benchmarks as contaminated and defective until audited: OpenAI dropped SWE-bench Verified (February 2026), then retracted its SWE-bench Pro recommendation (July 2026). Aggressive deduplication can hurt: FineWeb's global MinHash underperformed per-snapshot dedup. Record provenance per source, since hosting-site licenses are often missing or wrong. EU training-summary and copyright duties also reach open-source general-purpose model providers. Evidence is strongest for leakage, label errors and deduplication. It is weaker for practitioner sample-size heuristics. Several papers were read only as abstracts, and page content was extracted by a summarizing fetch tool, so check exact figures before quoting them.

## Findings

### 1. [strong] [CONFIRMED]

A living survey of ML-based science lists 41 papers across 30 fields reporting leakage failures, affecting 648 papers (table updated May 2024). Pitfalls include joint preprocessing, feature selection on both sets, duplicates across splits, proxy features, temporal leakage, non-independence and sampling bias.

- Rule: Before reporting a metric, write one sentence arguing why each pitfall is absent. If you cannot write it, the metric is unverified.
- Source: https://reproducible.cs.princeton.edu/ (table updated 2024-05)

### 2. [strong] [CONFIRMED]

In scikit-learn's demo with random, independent X and y, selecting features before the split gives 0.76 accuracy; splitting first gives 0.5.

- Rule: Split first and put every fitted transform inside a Pipeline. As a leakage smoke test, shuffle the labels and rerun: the score should fall to chance (the shuffle test is my extension of the demo).
- Source: https://scikit-learn.org/stable/common_pitfalls.html (stable docs, opened 2026-12)

### 3. [moderate] [not checked]

Google advises testing on data gathered after the training period and tracking three gaps: training vs holdout, holdout vs next-day, next-day vs live. A next-day vs live gap probably indicates an engineering error.

- Rule: For time-ordered data, train through day D and test from D+1. Diagnose by which gap is large, and check for pipeline bugs first when the live gap appears.
- Source: https://developers.google.com/machine-learning/guides/rules-of-ml (undated, long-standing guide)

### 4. [moderate] [not checked]

Google recommends logging features at serving time and training from those logs, because joined tables can change between training and serving. A Google Play table stale for 6 months, once refreshed, raised install rate by 2%.

- Rule: Log serving-time features even for a small share of traffic, share transform code, and alert on table freshness and feature coverage as well as job failure.
- Source: https://developers.google.com/machine-learning/guides/rules-of-ml (undated, long-standing guide)

### 5. [strong] [not checked]

In TensorFlow Data Validation, the L-infinity comparator detects skew only for categorical features; Jensen-Shannon divergence covers numeric and categorical. Schema environments handle fields such as labels that are legitimately absent at serving.

- Rule: Check that every numeric feature has a skew comparator that can fire. Declare expected train/serve differences explicitly instead of loosening the schema.
- Source: https://www.tensorflow.org/tfx/data_validation/get_started (undated)

### 6. [strong] [CONFIRMED]

An audit of 10 popular test sets estimated at least 3.3% label errors on average and at least 6% in ImageNet validation. On average 51% of algorithmically flagged candidates were confirmed by humans. Corrected labels can change model rankings.

- Rule: Audit test labels before choosing between close models. Use confident learning to rank suspects, then have humans decide; about half the flags were not errors, so never auto-delete.
- Source: https://arxiv.org/abs/2103.14749 (2021-11)

### 7. [strong] [CONFIRMED]

Lee et al. found over 4% of the validation set of standard datasets overlapped with training data, and over 1% of unprompted output from models trained on the raw data was verbatim training text. Deduplication cut memorized output about tenfold.

- Rule: Run near-duplicate detection across splits, not only within train. Assign whole duplicate clusters to one split.
- Source: https://arxiv.org/abs/2107.06499 (2022-03)

### 8. [strong] [CONFIRMED]

More deduplication is not always better. FineWeb's global MinHash left 4T tokens and barely beat no dedup at 350B training tokens; per-snapshot dedup left 20T and matched RefinedWeb. Small ablation runs can miss dedup effects.

- Rule: Inspect what survives dedup as well as what is removed, and ablate at a scale where duplicates actually recur. Judge filters by downstream score, not tokens removed.
- Source: https://arxiv.org/html/2406.17557v2 (2024)

### 9. [moderate] [not checked]

Subjective labeling follows either a descriptive paradigm (capture annotator differences) or a prescriptive one (apply one belief consistently). Unmanaged mixtures fail to serve a clear downstream use.

- Rule: State the paradigm at the top of the guideline. Prescriptive: resolve disagreement by fixing the rule. Descriptive: keep per-annotator labels and do not majority-vote them away.
- Source: https://aclanthology.org/2022.naacl-main.13/ (2022 (abstract read))

### 10. [moderate] [not checked]

Husain and Shankar recommend one domain expert as quality owner for most small and mid-sized teams, pass/fail labels over 1-5 scales, about 100 diverse traces for initial error analysis, and stopping when new traces add no new failure modes.

- Rule: Start with open-ended notes on about 100 traces and derive the rubric afterwards. With several annotators, label independently, measure chance-corrected agreement, revise the rubric, then relabel.
- Source: https://hamel.dev/blog/posts/evals-faq/ (2026-09-18, modified 2026-11-28)

### 11. [moderate] [CONFIRMED]

The alternative annotator test offers a statistical gate for replacing human labelers: 3+ annotators recommended, at least 30 instances (50-100 usually enough, about 100-150 at epsilon 0.1), epsilon 0.2/0.15/0.1 for experts/skilled/crowd, and winning rate at least 0.5.

- Rule: Do not bulk-label with an LLM until it passes this test on a random, multiply annotated sample. Rerun it after any model or prompt change.
- Source: https://arxiv.org/html/2501.10970v4 (2025-08)

### 12. [moderate] [CONFIRMED]

Across 37 replicated annotation tasks and 18 models, LLM labels led to wrong statistical conclusions about 31% of the time for strong 70B+ models and about 50% for 1B models. Human agreement did not predict risk. Correction restored Type I error but raised Type II by up to 60 points.

- Rule: When labels feed a statistical claim, fix the model and prompt in advance, report every configuration tried, and distrust results near p=0.05. If false positives matter most, use human labels only.
- Source: https://arxiv.org/html/2509.08825v2 (2025)

### 13. [moderate] [not checked]

Replacing real data with each generation of synthetic data tends toward model collapse. Accumulating synthetic data alongside the original real data avoided it in the tested settings.

- Rule: Never overwrite the real corpus. Tag each row with origin, generator, prompt version and generation number so synthetic data can be ablated or removed.
- Source: https://arxiv.org/abs/2404.01413 (2024-04 (abstract read))

### 14. [strong] [CONFIRMED]

OpenAI stopped reporting SWE-bench Verified: 59.4% of 138 audited hard problems had material defects, and all three frontier models probed could reproduce gold patches or problem details for some tasks. The 59.4% covers a non-random subset, not all 500 problems.

- Rule: Do not select a model on a public benchmark alone. Build a private, dated eval from your own work, embed canary strings, and probe whether models can recite the answers.
- Source: https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/ (2026-02-23)

### 15. [moderate] [CONFIRMED]

OpenAI later estimated about 30% of SWE-bench Pro's 731 public tasks are broken and retracted its recommendation. OpenAI is a vendor evaluating its own field.

- Rule: Audit the failures of any eval set before trusting its score: label each as model fault, underspecified prompt, overly strict test or low-coverage test.
- Source: https://openai.com/index/separating-signal-from-noise-coding-evaluations/ (2026-07-08)

### 16. [moderate] [CONFIRMED]

250 poisoned documents reliably implanted a gibberish-trigger backdoor in models from 600M to 13B parameters; 100 did not do so robustly. Absolute count mattered, not proportion. Larger models and complex behaviors are untested.

- Rule: Do not rely on dataset size to dilute bad data. Allowlist sources, pin content hashes, and review unusual clusters in scraped or user-contributed data.
- Source: https://www.anthropic.com/research/small-samples-poison (2025-10-09)

### 17. [strong] [not checked]

An audit of over 1,800 text datasets found license omission of 70%+ and error rates of 50%+ on widely used dataset hosting sites.

- Rule: Treat a hosting-site license tag as a lead, not proof. Trace to the original source, record license, URL, retrieval date and hash, and block ingestion when the license is unknown.
- Source: https://arxiv.org/abs/2310.16787 (2023-11)

### 18. [strong] [CONFIRMED]

AI Act Article 53 has applied since 2 August 2025. General-purpose model providers need a copyright policy honoring rights reservations and a public training-content summary. The open-source exemption does not cover these two duties.

- Rule: If you may be a general-purpose model provider in the EU, collect source-level provenance at ingestion and get legal advice on whether you qualify. Do not assume open weights exempt you.
- Source: https://artificialintelligenceact.eu/article/53/ (opened 2026-12)

### 19. [strong] [not checked]

Airflow's docs say tasks should give the same outcome on every rerun: use UPSERT instead of INSERT, read and write a specific partition, never read the latest available data, and avoid now() in critical computation.

- Rule: Key each task on its data interval. Accept a pipeline only after running the same partition twice and confirming identical row counts and content hash.
- Source: https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html (Airflow 3.4.1 docs)

### 20. [strong] [not checked]

With DVC hardlink or symlink caches, editing a workspace file in place would corrupt the cached version. DVC makes these files read-only; reflink and copy, the defaults, are safe.

- Rule: Run dvc unprotect or replace the file before editing. Never chmod around the read-only bit.
- Source: https://doc.dvc.org/user-guide/data-management/large-dataset-optimization (undated, opened 2026-12)

### 21. [moderate] [not checked]

The Open Data Contract Standard defines quality rules of type library, text, sql and custom. Text rules are not directly executable.

- Rule: Give each critical contract rule an executable form (library, sql or custom) and run it in the producer's CI. Count text-only rules as unenforced.
- Source: https://bitol-io.github.io/open-data-contract-standard/latest/data-quality/ (v3.1.0 or later)

## Failure modes

- Fitting scalers, imputers or feature selection before the split
- Random splits on time-ordered or grouped data, or duplicates straddling splits
- Trusting a public benchmark score without checking contamination and broken tests
- Treating high LLM-human agreement as proof that downstream conclusions hold
- Majority-voting away disagreement on a subjective task
- Writing the full rubric before looking at any data
- Letting an LLM do initial error analysis or ground truth without human review
- Overwriting real data with synthetic data, or losing the origin tag
- Maximizing deduplication without inspecting the survivors
- Append-only inserts and now() that duplicate or shift rows on retry or backfill
- Stale tables and falling feature coverage that raise no error
- Copying a license tag from a hosting site without tracing the source
- Editing hardlinked or symlinked DVC files in place

## Skill ideas

### leakage-audit (practitioner)

Fixes: Offline metrics that collapse in production because test information reached training

- Write down the prediction moment and what is known at that moment
- Choose the split by time, group or entity before any preprocessing
- Cluster near-duplicates and keep each cluster in one split
- Fit all transforms inside a pipeline on train only
- Check every top feature for being a proxy for the outcome
- Rerun with shuffled labels and investigate any score above chance
- Compare holdout, next-day and live scores

Done when: Each leakage pitfall has a written justification, cross-split duplicate count is zero at the stated similarity threshold, and the shuffled-label score is at chance

### label-dataset (practitioner)

Fixes: Inconsistent labels and unvalidated LLM annotation

- Declare the task prescriptive or descriptive
- Name one domain expert as quality owner
- Take open-ended notes on about 100 diverse examples, then draft the rubric
- Prefer binary questions; split a scale into several binary checks
- With multiple annotators, label independently, measure chance-corrected agreement, revise and relabel
- Before LLM bulk labeling, run the alternative annotator test on a random human-labeled sample
- Version the guideline with the labels

Done when: New examples add no new categories, agreement is reported with its coefficient and sample size, and any LLM labeler has a recorded pass on the replacement test

### dataset-provenance-gate (advanced)

Fixes: Training or evaluating on data with unknown license, origin or integrity

- Record source URL, retrieval date, acquisition method, original license and content hash per source
- Trace the license to the original publisher
- Tag synthetic rows with generator, prompt version and generation number
- Quarantine unknown licenses and unreviewed contributed data
- Pin the dataset version in every training and eval run

Done when: Every row resolves to a source record, no source has an unknown license, and a past run can be rebuilt from its pinned version

### rerunnable-data-pipeline (foundation)

Fixes: Retries and backfills that duplicate, drop or shift data, and silent data decay

- Key reads and writes on an explicit partition
- Use upsert or atomic partition replacement, never blind insert
- Remove now() and latest-data reads from task logic
- Put executable quality rules in a data contract at the producer boundary
- Validate schema, coverage, freshness and train/serve skew before training
- Fail closed: do not publish a partition that fails a critical check

Done when: Running one partition twice yields identical counts and hash, a historical backfill matches, and an injected bad batch is blocked

## Best sources

- [Leakage and the Reproducibility Crisis in ML-based Science](https://reproducible.cs.princeton.edu/): Maintained survey, leakage categories and info-sheet template
- [AI Evals: Everything You Need to Know](https://hamel.dev/blog/posts/evals-faq/): Current, concrete practitioner guidance on annotation and sample sizes; opinion-based
- [The FineWeb Datasets](https://arxiv.org/html/2406.17557v2): Rare public ablations of filtering and deduplication choices
- [The Alternative Annotator Test](https://arxiv.org/html/2501.10970v4): Usable procedure with parameters for replacing human annotators
- [Large Language Model Hacking](https://arxiv.org/html/2509.08825v2): Large-scale evidence on the downstream risk of LLM labels
- [Separating signal from noise in coding evaluations](https://openai.com/index/separating-signal-from-noise-coding-evaluations/): Recent audit showing how often benchmark tasks are broken
- [Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): First-party rules on skew, logging and next-day testing
- [Airflow Best Practices](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html): Official idempotency rules

## Not found or not confirmed

- Krippendorff alpha cutoffs (0.800 reliable, 0.667 tentative) appeared only in search excerpts; I did not open a readable primary source. The excerpts also say the cutoffs are contested.
- The detailed leakage subtypes (L1.1 to L3.3): the paper PDF was unreadable through the fetch tool.
- AI Act training-summary enforcement from 2 August 2026, fines, the 2027 date for older models and the Digital Omnibus effects: seen only in search results, mostly vendor sites. The Commission page I opened gives no compliance dates.
- Bartz v. Anthropic: final approval in July 2026 is confirmed by a page I opened, but the $1.5B total and the legal reasoning on pirated copies were not on it, so I made no finding.
- The original 2019 Google data validation paper was not opened; I used the TensorFlow Data Validation docs instead.
- Independent evidence for practitioner sample sizes such as 100 traces.
- University syllabus material on data for AI, Dagster official docs, and comparisons of dataset versioning tools were not covered.

# Pipelines

Open for near-duplicate detection, filter ledgers, join losses, comparing filters, scheduled rebuilds, data contracts or training/serving skew.

## Near-duplicate clusters

1. Hash a normalised copy (case, whitespace, punctuation, Unicode form) for exact duplicates. Keep the original text in the data. Do not normalise away meaning: case and punctuation matter in code.
2. Find candidates with MinHash and LSH, or embeddings for paraphrases. At a fixed signature size, more bands find more true pairs and more false ones.
3. Treat candidates as suspects. Compute the real similarity, such as n-gram Jaccard, before linking a pair.
4. Pick the threshold by reading pairs just above and just below it. Record the method, n-gram size and threshold: "zero duplicates" means nothing without them.
5. Take connected components, then read the largest. Chains of A~B~C, or a shared template or licence header, can merge unrelated rows into one giant cluster. Strip the boilerplate or tighten the threshold.
6. Use clusters for split assignment first. Removing copies inside train is a separate choice.

Keep a planted check: insert a copy, a lightly edited copy and an unrelated row, and confirm the first two are linked and the third is not.

More removal is not always better. FineWeb's global deduplication cut far deeper than its per-snapshot version and trained a worse model. Small ablations can miss the effect because duplicates barely recur at that size. Keep cluster size as a column so the choice can be changed later. When comparing competing filters and training is affordable, judge them by a downstream score with model and training code frozen.

## Filter ledger

Emit this from the pipeline, never by hand:

| source | rule + version | in | removed | share | kept |
|---|---|---|---|---|---|

- Order matters: a row removed by rule 1 is never counted by rule 3. To compare rules, also log each rule's standalone hit count.
- Count join losses. An inner join is a filter; a many-to-many join adds rows. Assert key uniqueness and the row count around each join.
- Parse errors, encoding failures and size limits are filters too. Send them to quarantine with a reason.
- Truncation keeps the row but may cut its label or ending. Report the truncated share.

## Reruns and backfills

Rerunning a task for the same partition must give the same result.

- Pass the data interval in as a parameter. Read and write that partition only, not "the latest" data.
- Replace the partition atomically, or upsert on a stable key. A plain insert duplicates rows on retry.
- Keep `now()` and unseeded randomness out of row values. Assign splits by hashing the split unit's stable key with a fixed salt; a seeded shuffle reassigns rows when data is added. With near-duplicate clusters, persist the assignments, because a new row can merge two clusters. If those sit in different splits, drop the train side.
- Snapshot mutable inputs, or record their version. Pin external models used in the pipeline: a changed classifier or embedder changes the data.
- Publish only after checks pass, by moving a pointer to a finished version.

Prove it on a scratch copy: run one partition twice and compare counts and hash; backfill an old one; feed one bad batch and see it blocked. For the hash, serialise columns in a fixed order, hash each row, sort the hashes, then hash the list. Exclude run timestamps.

## Checks that can fail

For each critical field, use an executable rule in the producer's CI or at ingestion. Rules written only as prose count as unenforced.

- **Block**: schema, key uniqueness, required fields, label values, freshness, row count far from recent history, split overlap.
- **Warn**: distribution shift, falling coverage of an optional field.

Check that each comparator fires on the type it guards. In TensorFlow Data Validation, L-infinity skew applies to categorical features only, so a numeric feature needs Jensen-Shannon. Declare expected training/serving differences, such as a missing label, instead of loosening the whole schema.

## Training and serving skew

Log features as served, even for a small share of traffic, and compare them with the features rebuilt offline for the same rows. Report the match rate per feature. A mismatch is a bug to fix before training. If no live system exists yet, record the check as pending and run it before launch.

## DVC, if the project uses it

- With hardlink or symlink caches, editing a tracked file in place can corrupt the cache. Run `dvc unprotect` or replace the file, and leave the read-only bit alone.
- `dvc repro --dry --allow-missing` may exit 0 when stages are out of date. In CI, also fail if the output contains `Running stage`.
- Undeclared inputs do not trigger a rebuild, so declare every script, parameter and data file.

## Sources

- https://arxiv.org/abs/2107.06499
- https://arxiv.org/html/2406.17557v2
- https://raw.githubusercontent.com/stanford-cs336/assignment4-data/main/cs336_assignment4_data.pdf
- https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html
- https://bitol-io.github.io/open-data-contract-standard/latest/data-quality/
- https://www.tensorflow.org/tfx/data_validation/get_started
- https://developers.google.com/machine-learning/guides/rules-of-ml
- https://doc.dvc.org/user-guide/data-management/large-dataset-optimization
- https://doc.dvc.org/user-guide/pipelines/running-pipelines

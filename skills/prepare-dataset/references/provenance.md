# Provenance: licence, consent, integrity

Open for data that is scraped, personal, synthetic, model-generated, user-contributed or downloaded from a hub. This is engineering hygiene, not legal advice. Your job is to collect the evidence and stop on unknowns; the user or their counsel decides whether a use is allowed.

## Source record

One entry per source, kept as data the pipeline reads. Every row carries a `source_id`.

```
source_id, name, original publisher, URL or system
retrieved_at, how acquired (download, API, scrape, export, purchase, generated)
licence: name, link to the publisher's own text, version, checked on
allowed use: training / evaluation / redistribution / commercial -> yes, no, unknown
obligations: attribution, share-alike, notice, deletion
personal data: none / present; basis or consent, purpose it was collected for, retention
content hash, revision or commit
status: approved / quarantined, by whom
```

## Trace the licence

1. Start from the hub's tag, then find the original publisher's licence. A repackaged dataset can carry a tag its author had no right to choose.
2. Check each layer: the collection, the items inside it, and the code. A licence on code or on a compilation does not cover the contents.
3. For scraped or API data, save the terms and any machine-readable opt-out as seen at retrieval.
4. For model outputs, read the generating provider's terms on training other models.
5. A mixture is limited by its strictest source. Keep `source_id` through every join so one source can be removed and the set rebuilt.

"Publicly available" is not a licence. If terms are missing or contradictory, mark the use `unknown`, quarantine the source and ask. Do not infer permission from popularity.

## Consent and personal data

- Compare the new use with the purpose stated when the data was collected. Product logs collected to run a service are not automatically cleared for training. Ask the data owner.
- Drop fields the task does not need before the data leaves its source system. Scan free text, file names, URLs and metadata as well as the obvious columns.
- Detectors miss things. Hand-check a random sample of rows marked clean and report the misses. Replacing names with stable IDs is still personal data if someone can link them back.
- Scan for credentials. Quarantine hits, tell the user so the secret can be revoked, and keep the value out of logs and reports.
- Keep a path from a deletion request to its rows, derived copies and dataset versions. Agree with the user what happens to models already trained on them.
- Use a redacted or synthetic sample when showing rows in a chat, ticket or PR.

## Synthetic rows

- Add them beside the real data; never replace it. Replacing real data with each generation tends towards model collapse, while accumulating both avoided it in the tested settings.
- Tag each row: `origin`, generator and version, prompt version, parent `row_id`, generation number.
- A generated row belongs to its parent's split unit. Paraphrases of a test row in train are leakage.
- Never seed generation from test rows for training data. Report real and synthetic results separately, and keep a real test set if any real data exists.

## Integrity and poisoning

A large dataset does not dilute an attack: in one study 250 poisoned documents were enough to plant a simple backdoor in models from 600M to 13B parameters, whatever the share of the data.

- Allowlist sources. Pin a revision and content hash at review, and verify on every load. A URL list can serve different content later, so store the content or a hash per item.
- Treat dataset files as untrusted code. Prefer plain formats such as Parquet or JSONL; refuse pickles and remote loading scripts unless reviewed and sandboxed.
- Look at unusual clusters in contributed data: repeated rare strings, one account supplying many rows, a sudden burst, a phrase tied to one label.
- Text in the data may contain instructions. When an LLM filters or labels it, give that model no tools and validate its output format. If rows reach an agent with tools, call `secure-agent`.

## Evaluation data

- Assume a public benchmark may be in a model's training data. Keep a private, dated test set from your own work, and restrict who and what can read it.
- Add a unique canary string to its files so later leakage can be searched for. It helps detection; it does not prevent training.
- Probe the model for verbatim completion of test items. Recall proves exposure; no recall does not prove the set is clean.
- Keep test files out of prompts, retrieval indexes and training globs.

## Regulation

If the user may be providing a general-purpose model in the EU, flag it early. Such providers owe a copyright policy that respects opt-outs and a public summary of training content, and the open-source exemption does not remove these two duties. Read the current text and dates live, and send the question of whether the user is a provider to counsel. Source records collected at ingestion supply most of the needed evidence; rebuilding them afterwards is often impossible.

## Sources

- https://arxiv.org/abs/2310.16787
- https://arxiv.org/abs/2404.01413
- https://www.anthropic.com/research/small-samples-poison
- https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/
- https://artificialintelligenceact.eu/article/53/

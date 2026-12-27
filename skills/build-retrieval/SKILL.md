---
name: build-retrieval
description: Build or fix document search for an AI feature, starting from the simplest option that works and measuring whether search or the answer step is failing.
disable-model-invocation: true
argument-hint: "[corpus or failing feature]"
---

# Build retrieval

Outcome: the simplest retrieval that meets a target, with each wrong answer traced to the stage that caused it. This prevents default vector pipelines, and prompt tuning when the evidence never arrived.

**Short path.** For a small, stable corpus that every user may read, put it all in a cached prompt, check about 20 (judgement) real questions, some unanswerable, and stop if they pass, skipping steps 1 to 6. If they fail, go to step 4. For one bad answer in an existing system, label its stage with step 4, fix that stage, rerun that question and a few that worked before, then stop.

## 1. Profile the corpus and queries

Look in the repo and data first; ask for the rest:

- Corpus size in tokens, counted, and how often it changes.
- About 10 (judgement) real queries, enough to see which kinds occur: exact identifier, paraphrase, count or filter, multi-hop. If none exist, write some, marked synthetic.
- Who may read what, and how soon an edit, deletion or revoked permission must take effect.
- Targets for answer quality, latency and cost.

**Done when** each item has a value, or is marked as an assumption the user has seen.

## 2. Start at the lowest rung that fits

If `choose-approach` already ruled out a rung, skip it.

| Situation | Start with |
|---|---|
| Under about 200,000 tokens, stable, same access for everyone | Whole corpus in a cached prompt |
| Files edited during the task, or exact names and codes | Search tools: grep, glob, direct reads |
| Counts, joins, attribute filters | A database query; do not embed the rows |
| Any other corpus, wording shared with the queries | Keyword index (BM25 or the database's full-text search) |
| Any other corpus, queries paraphrase the text | Keyword and dense, each measured alone |

- Regular edits or per-user access also need the sync and in-search filtering in step 6.
- The 200,000 figure is one vendor's guidance. Long input can be used poorly, so score it.
- Grep versus embeddings flips by domain. Test both.
- An agent's search tool returns a location or document ID with each hit.

**Rebuild rule, on every path.** Before a paid whole-corpus run, including re-chunking, prefixes and re-embedding, try a sample, estimate the cost and ask the user. Build beside the live index.

**Done when** the chosen rung answers one query end to end, and simpler rungs are rejected with a reason or queued as baselines.

## 3. Measure retrieval alone

Label each query's evidence as a **source span** (document, version, quoted text), not a chunk ID, so labels survive re-chunking. Open [retrieval-evals.md](references/retrieval-evals.md) to build the set, choose metrics or compare components.

Report recall at the k the model receives, plus a rank metric, for each retriever alone. Full context has no recall score: score its answers and go to step 4.

**Done when** one command prints these scores on the same queries, full context is scored by its answers, or the user knows there are no labels and results are provisional.

## 4. Find the failing stage

For each wrong answer, take the first row that is true. Log chunk IDs at every stage.

| Check, in order | Fault | Fix |
|---|---|---|
| The source does not contain the answer | Content | Add it, or answer "not found" |
| Span missing or garbled in the indexed text | Extraction, freshness | Parser, sync |
| Span indexed, not among the candidates | First-stage search or filter | Rung, chunking, query, access filter |
| Among the candidates, not in the final prompt | Rerank, cutoff, truncation | Depth, threshold, context budget |
| In the final prompt, answer still wrong | Generation | Rerun with only the gold span. Now right: cut distractors. Still wrong: prompt or model |

Count correct answers that lacked the evidence separately. Insufficient context alone is a poor trigger for refusing; add a confidence signal tuned on your labels.

**Done when** every wrong answer in the set has one stage label.

## 5. Add one component at a time

Change only what the largest group points to, then rerun step 3 on tuning queries. If it points to content, extraction, freshness or generation, fix that, rerun the whole set and go to step 6.

- **Chunks**: start with recursive splitting at 200-400 tokens, no overlap, and sentence punctuation among the separators.
- **Contextual prefix**: when chunks lose what they refer to, prepend 50-100 tokens situating each, in both indexes.
- **Hybrid**: a weak path can drag fusion below the better single retriever. Start with reciprocal rank fusion (RRF). Never apply a cosine-style cutoff to RRF scores.
- **Rerank**: sweep candidate depth against no reranker and keep the smallest depth on the plateau.
- **Attribute combinations**: use filters or keyword search, not a bigger embedding model.
- **Graph**: only when multi-hop or whole-corpus synthesis dominates the failures; compare with plain retrieval plus reranking.

**Done when** each kept component beats the version without it on held-out queries by enough to justify its cost, with the queries it made worse listed; or the non-search fix has before and after answers on the set. "Nothing added" is a valid result, and the right one without labels.

## 6. Make it safe to run

If the corpus changes, access differs between users, or outsiders can write to it, open [freshness-and-access.md](references/freshness-and-access.md). In every case:

- Enforce access inside the search, using identity from the authenticated session, never from model output.
- Treat retrieved text as data. If its reader has tools, private data or a way to send data out, call `secure-agent`.
- Call `build-evals` to score final answers and gate releases. Suggest `/release-ai-change` for rollout.

Report: chosen rung, scores on n queries, components kept and rejected, failures by stage, edit, deletion and revocation lag, what would change the choice.

**Done when** the report is delivered, and each access and freshness test passes, does not apply, or is listed as not run.

## Teach

Just before revealing the step 4 labels, ask once: "Of the wrong answers, how many had the right evidence in the prompt?" Then show the count per stage. Skipping is free; on "just ship", ask nothing.

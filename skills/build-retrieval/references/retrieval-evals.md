# Retrieval evals

Open at step 3 to build the labelled set, and at step 5 when comparing components.

## Build the query set

1. Take real queries from logs first, with permission and personal data removed. Fill gaps by picking a fact in a document and writing a question it answers. Mark these synthetic: they cannot show how often a failure happens in production, so replace them as real queries arrive.
2. Rewrite synthetic questions that copy the source's wording. Shared words flatter keyword search.
3. For each query store:

```
query, kind, origin (real | synthetic), user or role
evidence: [{doc_id, version, quoted span}]   # empty if unanswerable
expected answer or key facts
```

4. List every span that would answer the query. When a retriever returns an unlabelled passage that answers it, add the span and rescore **every** system. Otherwise the set favours whichever retriever helped to build it.
5. Include unanswerable questions, some close to real content.
6. Split into tuning and held-out queries. Keep questions about the same document on one side.

Sizes, by purpose (judgement): 20-50 to find a broken stage; 200-400 before tuning a fusion weight. Compare per query on the same set. For close options, call `build-evals` to compute the smallest difference the set can detect; it may need far more queries.

## Metrics

| Question | Metric |
|---|---|
| Did the needed evidence arrive? | Recall@k, at the k the model receives |
| Did *all* of it arrive, for multi-hop? | Share of queries with every required span in top k |
| Is it near the top? | MRR for one right passage, nDCG for several or graded |
| How much noise comes with it? | Token precision: relevant retrieved tokens / all retrieved tokens |
| Is the reranker's ceiling too low? | Recall at candidate depth, before reranking |
| Is the approximate index losing results? | Overlap of its top k with exact search |

- When comparing chunk sizes, fix the token budget rather than k. Ten 800-token chunks and ten 200-token chunks are different amounts of context. Score by overlap with the labelled spans.
- Report by query kind. An average hides a retriever that fails on every identifier.
- Report full context and tool-based search by answer quality, cost and latency on the same queries, beside the indexed options. For tool search, also record how results were delivered (inline or file, snippet size, truncation), since that alone can flip a comparison.

## Order of experiments

1. Keyword alone, dense alone.
2. Chunking, if the span is split or buried.
3. Contextual prefix, if chunks are ambiguous alone.
4. Fusion: RRF, then one tuned weight. One study of seven datasets with a small encoder suggests trying 0.6-0.7 on dense when dense clearly leads, and RRF when the two are balanced. Treat these as starting points and recheck when the encoder or corpus changes.
5. Reranker depth: for example 0, 20, 50, 100, 150. Pick the smallest on the plateau, at an acceptable p95 latency.

Record for each run: corpus version, chunker, encoder, index settings, k, scores by kind, latency, cost. Changing the encoder means re-embedding the corpus; vectors from two encoders cannot share one index.

For each accepted change, list queries it fixed and queries it broke. In that same study, the fusion that raised the average on every dataset still hurt 8-21% of queries.

## Separate retrieval from generation

Run the same generator in three conditions:

| Context given | What it tells you |
|---|---|
| None | What the model already knows; those questions do not test retrieval |
| Gold spans only | The best answer score perfect retrieval could give |
| Retrieved | The real system |

A large gap between gold and retrieved points to retrieval or distractors. A low gold score points to the prompt, model or labels, and no retriever will fix it.

**Sufficiency** asks whether the context supports a plausible answer to the question. A model can label it without a reference answer, but check that labeller against human labels on your data before relying on it. Sufficient does not mean correct: a stale document can be sufficient and wrong.

For unanswerable questions, report the wrong-answer rate and, beside it, the refusal rate on answerable ones. Either number alone is easy to game.

## Comparing answers with a judge

Pairwise judges can prefer an answer for its position or length; swapping order moved reported graph-retrieval win rates by over 30%. Run both orders, match answer lengths, allow ties, repeat, and compare a system with itself first. If self-comparison is not near even, discard the judge. `build-evals` owns judge calibration.

## Pages, tables and scans

Start with extracted text plus a reranker. Add page-image retrieval only if it wins on your queries, split by evidence type (prose, table, chart). Cite the page; do not ship model-drawn evidence boxes without measuring them.

## Sources

- https://hamel.dev/blog/posts/evals-faq/ (retrieval first, synthetic queries)
- https://www.trychroma.com/research/evaluating-chunking (token-level metrics, chunk sizes)
- https://www.anthropic.com/news/contextual-retrieval
- https://arxiv.org/html/2610.30612v1 and https://arxiv.org/html/2508.01405 (when fusion hurts)
- https://arxiv.org/abs/2210.11934 (tuned weight versus RRF)
- https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking (RRF scores)
- https://arxiv.org/html/2411.11767 (reranker depth)
- https://arxiv.org/html/2508.21038v2 (limits of single-vector search)
- https://arxiv.org/html/2605.15184 and https://arxiv.org/html/2608.01507 (grep versus vectors)
- https://arxiv.org/html/2411.06037v3 (sufficient context)
- https://arxiv.org/html/2506.05690v3 and https://arxiv.org/html/2506.06331v2 (graphs, judge bias)
- https://arxiv.org/html/2601.08620v2 (page images)

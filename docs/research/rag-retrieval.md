# rag-retrieval

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Treat retrieval as a measured search problem, and skip it when the corpus fits in context. Start with full context for small stable corpora, live search for changing files, and an index for large stable or fuzzy-query corpora. Add hybrid, reranking or graphs only when each beats a single-retriever baseline on your own labelled queries. Several defaults are weaker than folklore suggests: hybrid can lose to the better retriever, rerankers can degrade when given too many candidates, chunk overlap often buys little, and GraphRAG gains shrink once judge bias is controlled. Grep versus embeddings is contested: grep won inline on conversational-memory QA, semantic search won on repository QA, and vendor A/B data favours using both. Access control belongs inside the search, not after a small top-k, and permission sync is not immediate revocation. Many figures come from single studies, old models or interested vendors, so use thresholds as starting points. Papers and docs were read through a summarising fetch tool, some only in part or as abstracts, so recheck numbers before quoting them.

## Findings

### 1. [moderate] [not checked]

Anthropic advises skipping RAG when the knowledge base is under about 200,000 tokens (~500 pages): put it all in a cached prompt. Counterweight: Chroma found all 18 models it tested became less reliable as input grew (https://www.trychroma.com/research/context-rot).

- Rule: Count corpus tokens first. Under ~200k and shared by all users, build the full-context cached baseline and make RAG beat it on evals. Do not assume fitting in the window means it is used well.
- Source: https://www.anthropic.com/news/contextual-retrieval (2024-09-19)

### 2. [moderate] [CONFIRMED]

Contextual retrieval cut Anthropic's top-20 retrieval failure rate from 5.7% to 3.7% (contextual embeddings), 2.9% (plus contextual BM25) and 1.9% (plus reranking 150 to 20). Quoted one-time cost was $1.02 per million document tokens with caching. First-party result on 2024 models.

- Rule: If misses come from chunks that lost their document context, prepend 50-100 tokens of chunk-specific context before both embedding and BM25 indexing. Generic document summaries gave very limited gains. Re-run the ablation on your corpus.
- Source: https://www.anthropic.com/news/contextual-retrieval (2024-09-19)

### 3. [moderate] [not checked]

In Chroma's test (472 queries, 5 chunks retrieved), recursive 200-token chunks with no overlap reached 88.1% recall and 7.0% precision, versus 85.4% and 1.5% for recursive 800/400. Recall standard deviations were large, so small gaps mean little. Overlap did help one MiniLM configuration.

- Rule: Start with recursive splitting at 200-400 tokens, zero overlap, and sentence punctuation in the separators. Add overlap or LLM/semantic chunking only if token-level recall improves on your data.
- Source: https://www.trychroma.com/research/evaluating-chunking (2024-07-03)

### 4. [moderate] [CONFIRMED]

Hybrid is not free. Across 7 BEIR datasets with BGE-small, RRF (k=60) lowered mean nDCG@10 versus dense-only on 5 of 7, while interpolation at 0.7 raised it on all 7 yet still hurt 8-21% of queries. Generated answers were not tested.

- Rule: Always report BM25-only, dense-only and fused results. If dense leads BM25 by about 0.04 nDCG or more, try weighted interpolation at 0.6-0.7 dense; if roughly balanced, try RRF. Recheck when the encoder or corpus changes.
- Source: https://arxiv.org/html/2610.30612v1 (2026-10-23)

### 5. [moderate] [not checked]

A separate study on 11 datasets found a weakest-link effect: a poor path can pull fusion below the best single path (for example 0.650 full-text and 0.390 dense fused by RRF to 0.604). It is not universal; two mediocre paths sometimes improved together.

- Rule: Measure each path alone before fusing, and drop or down-weight a clearly weak one.
- Source: https://arxiv.org/html/2508.01405 (2025-08 (v2 read))

### 6. [moderate] [not checked]

Bruch et al. report that convex combination beats RRF in and out of domain, that RRF is sensitive to its parameters, and that the single weight needs only a small set of training examples. Abstract read only; it states no example count.

- Rule: Use RRF when you have no labels. Once you have labelled queries, tune one fusion weight and compare it with RRF on held-out queries.
- Source: https://arxiv.org/abs/2210.11934 (2023-05 (v2))

### 7. [strong] [not checked]

RRF scores come from ranks: each fused query contributes at most about 1/k, so the ceiling moves with the number of queries fused. They are not comparable with BM25, cosine or reranker scores.

- Rule: Never apply a cosine-style relevance cutoff to an RRF score. Threshold on a calibrated reranker score or on per-retriever subscores.
- Source: https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking (2026-11-17)

### 8. [strong] [CONFIRMED]

Rerankers can degrade with more candidates. On academic datasets 85.0% of experiments beat the retriever at some K, but 60.0% helped and then dropped at a higher K, and 53.3% helped yet ended below the retriever at maximum K. Irrelevant documents ranked in the thousands were promoted into the top 10.

- Rule: Sweep candidate depth (for example 20, 50, 100, 150, 300) against a no-reranker baseline and keep the smallest K on the plateau. Do not raise K to fix poor first-stage recall.
- Source: https://arxiv.org/html/2411.11767 (2025-07-11 (v2))

### 9. [strong] [CONFIRMED]

Embedding dimension caps which top-k sets a single-vector model can return. On LIMIT (50k docs), the listed single-vector models reached at most 18.9% recall@100 while BM25 reached 93.6%. BM25's lead relies on word overlap and collapses when synonyms are swapped in. LIMIT is an adversarial stress test.

- Rule: For queries that combine arbitrary attributes or sets, use structured filters, lexical search or multi-vector reranking, not a bigger embedding model.
- Source: https://arxiv.org/html/2508.21038v2 (2026-03-12 (v2))

### 10. [contested] [CONFIRMED]

On 116 LongMemEval questions, grep beat vector search in all 10 harness/model pairs when results were returned inline, but split 5-5 when results were delivered as files. The PwC authors limit this to conversational-memory QA and do not claim grep beats vector in general.

- Rule: Treat result delivery (inline or file, truncation, snippet size) as an experimental variable. Do not cite this paper as proof that grep beats embeddings for code or documents.
- Source: https://arxiv.org/html/2605.15184 (2026-05)

### 11. [contested] [not checked]

On 720 repository questions, a ReAct agent with a vector index passed 65.2% versus 46.2% for a planner plus grep-style sub-agent, at about $0.32 versus $0.74 per correct answer. Tools and orchestration varied together: 41.8% of the grep system's failures were hand-off breakdowns.

- Rule: For read-only QA on a stable, indexable repo, test a semantic index before a multi-agent grep design. If you delegate search, require returned file:line evidence and a loop limit.
- Source: https://arxiv.org/html/2608.01507 (2026-08)

### 12. [moderate] [not checked]

Cursor reports 12.5% higher average codebase-QA accuracy with semantic search, and an online A/B gain in code retention of 0.3% overall and 2.6% in codebases of 1,000+ files. It says grep plus semantic search works best. Vendor data, custom embedding model, no sample sizes in the post text.

- Rule: Start coding agents with grep and glob; consider adding semantic search for repos above roughly 1,000 files or concept-style queries, keeping grep available.
- Source: https://cursor.com/blog/semsearch (2025-11-06)

### 13. [moderate] [not checked]

Anthropic describes Claude Code as loading CLAUDE.md up front and using glob and grep just in time, which bypasses stale indexes. It concedes runtime exploration is slower than precomputed retrieval and suggests hybrids may suit less dynamic content such as legal or finance.

- Rule: Choose by churn: live search for content edited during the task, a precomputed index for stable corpora. If you index changing data, store a source version and re-read the source before acting on it.
- Source: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents (2025-09-29)

### 14. [moderate] [CORRECTED]

In GraphRAG-Bench (novel set, GPT-4o-mini), best-case graph systems tied vanilla RAG on fact retrieval (60.14 vs 60.92) and led on complex reasoning (53.38 vs 42.93) and summarisation (64.40 vs 51.30). Prompt tokens averaged 879 for RAG, 1,008 for HippoRAG2 and 331,375 for Microsoft GraphRAG global. The paper's prose and table disagree on some token counts.

**Corrected by fact-check, use this instead:** Numbers are right; the framing needs detail. The RAG baseline is RAG with reranking, and it was slightly ahead on fact retrieval. 'Best-case' picks a different winner per column: HippoRAG2 for facts and reasoning, MS-GraphRAG for summarisation (HippoRAG2 scored 64.10 there). Most graph systems trailed on facts. The score table does not say whether MS-GraphRAG ran in local or global mode, so do not pair 64.40 with 331,375 tokens.

- Rule: Consider a graph only when labelled failures are mostly multi-hop or corpus-wide synthesis. Set a token budget first, and compare against vanilla RAG with reranking.
- Source: https://arxiv.org/html/2506.05690v3 (2026-02-22 (v3))

### 15. [strong] [not checked]

LLM-judged GraphRAG wins are fragile. Swapping answer order moved win rates by over 30%, and a 25-token length gap on ~200-token answers could produce a gap over 50%. After correction, LightRAG's Agriculture win rate fell from the reported 66.70% to 39.06%.

- Rule: For pairwise judging, run both orders, match lengths, allow ties, repeat trials, and first compare a system with itself. If self-comparison is not near even, discard the judge.
- Source: https://arxiv.org/html/2506.06331v2 (2026-08-13 (v2))

### 16. [strong] [not checked]

Insufficient context often yields confident errors: on a human-annotated set, hallucination in those cases ranged from 15.4% (GPT-4o) to 40.4% (Gemini 1.5 Pro). Models still answered 35-62% of insufficient-context benchmark cases correctly, so insufficiency alone is a poor abstention trigger. Older models.

- Rule: Label each failure as context-insufficient (fix retrieval) or context-sufficient (fix generation). Gate abstention on sufficiency plus confidence, and include unanswerable questions in the eval set.
- Source: https://arxiv.org/html/2411.06037v3 (2025-04-23 (v3))

### 17. [moderate] [not checked]

In a small single-author benchmark (SQuAD, 28,227 chunks, simulated permissions), post-filtering a top-5 left 48.7% of answers in context at 1% scattered visibility versus 85.0% for exact pre-filtering, and 49.7% of its contexts were empty. No method leaked, so the harm was silent recall loss.

- Rule: Enforce permissions inside the search. Use exact scan or per-tenant partitions for very small permitted sets, filter-aware ANN otherwise. Track the rate of queries returning fewer than k chunks, by permission selectivity.
- Source: https://github.com/Adarsh121003/access-controlled-rag-filtering (not stated)

### 18. [strong] [CONFIRMED]

In pgvector, hnsw.ef_search defaults to 40, and in a shared approximate index one tenant's vectors can affect others' recall and speed. The README says HNSW iterative scans are on by default as of 1.0; earlier versions need them enabled.

- Rule: Check the installed version. Index the filter column, use partial indexes for few values and list partitioning for many or for tenants, and measure recall by rerunning queries with SET LOCAL enable_indexscan = off.
- Source: https://github.com/pgvector/pgvector (read 2026-12-26)

### 19. [strong] [not checked]

Microsoft states that permission refresh in Azure AI Search does not provide immediate revocation or a corpus-wide freshness SLA. Query-time checks use whatever permission metadata was last synchronised.

- Rule: Define a maximum revocation lag and test it: revoke access, then time until the chunk stops appearing. For sensitive data, recheck authorisation at the source before chunks reach the model.
- Source: https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview (2026-12-17)

### 20. [moderate] [not checked]

Husain and Shankar advise evaluating retrieval first as a search problem (Recall@k, Precision@k, MRR) on query-document pairs that can be generated from document facts, then evaluating generation with error analysis and judges validated against human labels. Practitioner guidance, not a controlled study.

- Rule: Do not tune prompts until retrieval recall@k is measured. Seed the set synthetically, then replace it with real queries, since synthetic data cannot show production failure frequency.
- Source: https://hamel.dev/blog/posts/evals-faq/ (2026-11-28 (modified))

## Failure modes

- Building a vector pipeline for a corpus that fits in a cached prompt, with no full-context baseline.
- Shipping hybrid search on reputation: a weak path drags fused ranking below the better single retriever.
- Applying a cosine-style cutoff to RRF scores, whose range depends on how many queries were fused.
- Raising reranker depth to fix recall, which lets irrelevant deep candidates into the top results.
- Post-filtering a small top-k by permission: no leak and no error, just thin or empty contexts for restricted users.
- Treating an ACL-aware index as live authorisation when permissions are only as fresh as the last sync.
- Accepting GraphRAG wins from a single-order LLM judge without controlling position, length and trial variance.
- Tuning the generation prompt when the retrieved context never contained the answer.
- Abstaining on every insufficient-context case, which discards answers the model would have got right.
- Delegated search agents that lose evidence at hand-off but still answer confidently, or loop without terminating.
- Generalising a grep-versus-vector result across domains, harnesses or result-delivery methods.
- Testing only answerable questions, so confident answers from missing context go unseen.
- Ingesting documents with hidden text, such as white-on-white instructions, without extraction checks (OWASP LLM08:2025 scenario).

## Skill ideas

### choose-retrieval (foundation)

Fixes: Defaulting to chunk-embed-top-k when full context, live search or structured queries would be simpler and better.

- Record corpus tokens, change rate, query types, permission model and latency/cost budget.
- Under ~200k tokens and shared by all users: build the cached full-context baseline first.
- Exact identifiers or files edited during the task: grep/glob and direct reads.
- Counts, joins and attribute filters: query the database instead of embedding rows.
- Large, stable corpus with paraphrased queries: build an index, keeping lexical search available.
- Consider a graph only after labelled failures show multi-hop or corpus-wide synthesis dominates.
- Write down the rejected options and the measurement that would reverse the decision.

Done when: A short decision record names the chosen approach, corpus token count, change rate, permission model, simplest baseline and the metric that would trigger a switch.

### eval-retrieval (practitioner)

Fixes: Tuning prompts or swapping components without knowing whether retrieval or generation is failing.

- Build a labelled set of queries with gold evidence; aim for 200-400 before tuning fusion, and include unanswerable queries.
- Label evidence as source spans, not chunk IDs, so the set survives re-chunking.
- Report recall@k and a rank metric for lexical-only, dense-only and fused retrieval.
- Change one thing at a time: chunking, contextual prefixes, fusion weight, then reranker depth.
- Sweep reranker depth against a no-reranker baseline and keep the smallest K on the plateau.
- Label each wrong answer context-insufficient or context-sufficient before choosing a fix.
- For pairwise judges: both orders, matched lengths, ties, repeats and a self-comparison check.
- Confirm the winner on held-out queries and list the queries it made worse.

Done when: A reproducible command prints per-stage metrics on a held-out set against every single-retriever baseline, and each retained component shows a gain that justifies its cost.

### secure-and-fresh-index (advanced)

Fixes: Silent recall loss for restricted users, delayed revocation, and stale or poisoned chunks reaching the model.

- Store tenant, permission metadata, source ID, source version and indexed-at time on every chunk.
- Derive identity from the authenticated session on the server, never from model output.
- Filter inside the search; use exact scan or partitions for very small permitted sets.
- Compare filtered ANN with filtered exact search by selectivity bucket, using realistic clustered permissions.
- Alert on queries that return fewer than k chunks.
- Propagate updates, deletions and permission changes, and set a maximum lag for each.
- Recheck source authorisation before generation for sensitive data.
- Check extracted text for hidden content at ingestion, treat retrieved text as data, and log retrieved chunk IDs.

Done when: Automated tests show cross-tenant queries return no forbidden chunks, a revoked and a deleted document disappear within the stated lag, and filtered recall meets the target in every selectivity bucket.

## Best sources

- [The Fusion Tax: A Diagnostic Analysis of When Hybrid Retrieval Hurts](https://arxiv.org/html/2610.30612v1): Per-query harm from hybrid search, with usable starting thresholds and clear limits.
- [Drowning in Documents: Consequences of Scaling Reranker Inference](https://arxiv.org/html/2411.11767): Direct evidence that deeper reranking can reduce quality.
- [Introducing Contextual Retrieval (Anthropic)](https://www.anthropic.com/news/contextual-retrieval): Stage-by-stage ablation, cost figure and the 200k-token rule for skipping RAG.
- [How Significant Are the Real Performance Gains? An Unbiased Evaluation Framework for GraphRAG](https://arxiv.org/html/2506.06331v2): Quantifies judge bias and gives a reusable pairwise-evaluation procedure.
- [When to use Graphs in RAG (GraphRAG-Bench)](https://arxiv.org/html/2506.05690v3): Splits graph versus vanilla RAG by task type and token cost.
- [Sufficient Context](https://arxiv.org/html/2411.06037v3): Separates retrieval failures from generation failures and informs abstention.
- [Deep Agentic Search for Repository-Level Code Question Answering](https://arxiv.org/html/2608.01507): Counterevidence to grep-only claims, with cost per correct answer and failure categories.
- [pgvector README](https://github.com/pgvector/pgvector): Primary reference for filtering, iterative scans, partitioning and recall checks.

## Not found or not confirmed

- A controlled study isolating grep versus embeddings versus both for code editing with orchestration held constant. The studies read confound tools with harness, or come from a vendor.
- Independent replication of Anthropic's contextual retrieval figures; I did not search for one specifically.
- A measured corpus size at which RAG overtakes full context on current models. The 200k figure is 2024 vendor guidance.
- Evidence for a universal chunk size, reranker depth or fusion weight.
- Controlled evidence on index freshness, such as answer quality versus index lag. Freshness rules here rest on vendor documentation and engineering judgement.
- Detailed SharePoint permission-sync edge cases in Azure: the page was fetched, but my search of the saved copy was blocked by the auto-mode check, so only the overview page's statement is cited.
- Primary confirmation of the reported statement that Claude Code tried and dropped a local vector database. I saw it only in search excerpts and left it out of the findings.
- University course syllabi on RAG: not searched in this pass.

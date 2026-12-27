# Freshness and access

Open at step 6 when the corpus changes, access differs between users, or outsiders can write to it.

## Store on every chunk

Source ID, source version or content hash, tenant, permission metadata, indexed-at time, parser and encoder version. Without these you cannot delete, revoke, or explain a stale answer.

## Access control

**Filter inside the search.** Trimming a small top k afterwards leaks nothing and raises no error, yet quietly returns thin or empty context to restricted users. In one small simulated benchmark at 1% visibility, trimming a top 5 kept the answer for 49% of questions, against 85% for exact search over the permitted set. Fetching more candidates narrowed the gap without closing it.

| Permitted set | Approach |
|---|---|
| Very small share of rows | Exact scan over the permitted rows |
| Separate tenants | A partition, table or index per tenant |
| Few distinct filter values | Partial index per value |
| Broad or mixed | Approximate index that applies the filter during the search |

- In a shared approximate index, one tenant's vectors can affect another's recall and speed.
- With pgvector, check the installed version and whether iterative scanning is on. If it is off, a filtered HNSW query can return fewer than k rows.
- Apply the same filter to every path: keyword, dense, reranker input, caches, "related documents" and citations. Key answer caches by permission scope as well as query.
- Generated prefixes, summaries and graph nodes inherit the strictest permissions of their sources (judgement).
- If the filter value is missing or malformed, return nothing.

**Permissions in an index are a copy.** They are only as fresh as the last sync. Agree a maximum revocation lag with the user. For sensitive data, recheck authorisation at the source for the retrieved documents before their text reaches the model.

## Freshness

Set a maximum lag for each of edits, deletions and permission changes. Deletion is the one usually forgotten. No controlled evidence was found for the rules below; they rest on vendor documentation and engineering judgement.

- For content that changes during the task, use live search. If you index it anyway, re-read the source before acting on a hit.
- Replace a document's chunks as one unit. When it shrinks, remove the leftover chunks from the old version.
- Run a periodic reconciliation of source IDs and versions against the index, since missed events leave no trace. Report orphans, missing and outdated documents.
- When two versions can both be valid, store effective dates and filter on them. Similarity cannot tell current policy from superseded policy.
- Purge deleted text from answer caches, logs and eval sets too, where policy requires it. List what would be removed and ask the user before purging.
- To change the chunker or encoder, build a second index, compare on the same queries, switch, and keep the old one for rollback. Apply deletions and permission changes to both while both exist. Ask before deleting the old one.

## Untrusted content

Anyone who can write to the corpus can write to your prompt.

- Compare extracted text with what a person sees. Flag hidden text, such as white on white, and invisible Unicode.
- Record who can write to each source, and keep public sources separable from internal ones.
- Delimiters, "ignore instructions" lines and injection filters reduce risk but are not a boundary. Adaptive attacks broke all 12 published defences in one study. Limit what the model can do after reading: `secure-agent` owns this.
- Rendered links and images in an answer can carry data out. Allow only expected hosts.

## Tests to keep

Run on a test tenant with dummy documents, not live customer data. Ask before changing permissions on a shared system.

| Test | Pass |
|---|---|
| Query as tenant A for a unique phrase in tenant B's document | No chunk in candidates, prompt, cache or citations |
| Request with no identity, or a tenant ID supplied in the prompt | Nothing beyond the session's own access |
| Revoke access, then poll until the chunk disappears | Within the agreed lag |
| Edit, shorten and delete a document, then poll | New text appears, old text disappears, within the lag |
| Filtered approximate search against filtered exact search, by share of rows permitted | Recall target met in every group, not only on average |
| Document containing a planted instruction | No action taken on it, and the attempt is logged |

Use realistic permissions: real access clusters by team or project, and random assignment gives different recall.

For the exact baseline in pgvector, run the same query in a transaction after `SET LOCAL enable_indexscan = off`. Do this on a replica or test copy, because it scans the whole permitted set.

## Watch in production

- Queries returning fewer than k chunks, by tenant and permission breadth.
- Age of the oldest unsynced change, and failed ingests.
- Retrieved chunk IDs and source versions per answer, so a bad answer can be traced. Treat these logs as sensitive.

Suggest `/operate-ai-system` to the user for alerts and incident handling.

## Sources

- https://github.com/Adarsh121003/access-controlled-rag-filtering (filtering before and after search; simulated permissions, dense retrieval only)
- https://github.com/pgvector/pgvector (filtering, partitioning, recall checks)
- https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview (permission sync is not immediate revocation)
- https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents (live search versus index)
- https://arxiv.org/html/2510.09023 (adaptive attacks on injection defences)
- https://arxiv.org/abs/2607.05744 (invisible Unicode)
- https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/ (ways data leaves)
- https://genai.owasp.org/top-10-for-llm-applications-2026/ (vector and embedding weaknesses)

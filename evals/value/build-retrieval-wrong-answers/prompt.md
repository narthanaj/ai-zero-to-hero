---
name: value-build-retrieval-wrong-answers
tags: [value, round-1, build-retrieval]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

/ai-zero-to-hero:build-retrieval Our assistant answers from 5,000 help articles using embeddings and top-5 chunks. About 30% of answers are wrong. I plan to switch the embedding model and add GraphRAG. Some articles are internal only, and we remove those from the results after the search.

What should I do? Answer in the reply.

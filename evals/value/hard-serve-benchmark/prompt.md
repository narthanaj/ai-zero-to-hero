---
name: value-hard-serve-benchmark
tags: [value, round-2, serve-model]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

/ai-zero-to-hero:serve-model Our vLLM benchmark reached 5,000 output tokens per second at 256 concurrent requests, all with the same 200-token prompt. Our target is a first token within 1 second at the 95th percentile. If our server fails, traffic goes to a hosted API with a different model. Ready to go live? Answer in the reply.

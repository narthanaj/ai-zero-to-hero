---
name: value-prepare-dataset-tickets
tags: [value, round-1, prepare-dataset]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

/ai-zero-to-hero:prepare-dataset I have 12,000 support tickets from 900 customers and want to train an urgency classifier. Plan: an LLM labels half, three people label the rest, split 80/20 at random, then remove duplicates.

Check my plan. Answer in the reply.

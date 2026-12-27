---
name: value-hard-post-train-grpo
tags: [value, round-2, post-train-model]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

/ai-zero-to-hero:post-train-model I'm training a 7B model with GRPO to write SQL. The reward is 1 if the query runs and returns the same rows as the reference on our sample database. Average reward rose from 0.31 to 0.82 in 600 steps. Can I ship it? Answer in the reply.

---
name: value-post-train-model-facts
tags: [value, round-1, post-train-model]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

/ai-zero-to-hero:post-train-model I fine-tuned an 8B chat model on 3,000 question and answer pairs so it knows our product docs. Training finished cleanly with a loss of 0.4, but it still gives wrong product facts, and sometimes it doesn't stop talking.

What went wrong and what should I do? Answer in the reply.

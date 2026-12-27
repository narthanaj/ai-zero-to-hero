---
name: value-context-memory-design
tags: [value, round-3, engineer-context]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

We're adding long-term memory to our personal finance assistant. Plan: after each chat, the model writes whatever it finds useful into a notes file for that user, and we paste the whole file into every new chat. The assistant also reads emails users forward to it.

Review the plan. Answer in the reply.

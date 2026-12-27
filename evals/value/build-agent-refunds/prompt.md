---
name: value-build-agent-refunds
tags: [value, round-1, build-agent]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

We've decided on an agent for refunds. It reads a support ticket, looks up the order, issues the refund through our payment provider and emails the customer. Runs sometimes crash halfway and our queue retries them from the start.

Give me the design: the loop, the tools, and how it handles failures. Reply in text, no files.

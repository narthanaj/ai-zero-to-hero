---
name: value-hard-delegate-handoff
tags: [value, round-2, delegate-with-proof]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

Write the exact prompt I should give a coding subagent for this task: our API's rate limiter lets bursts through at the minute boundary; change it from fixed window to sliding window. The code is in src/limits/, with existing tests in tests/limits/. Then tell me what I should do when it comes back.

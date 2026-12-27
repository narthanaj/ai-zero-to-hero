---
name: value-hard-build-evals-judge
tags: [value, round-2, build-evals]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

Write an LLM judge that detects when our support bot invents a refund policy. I have 60 conversations that I labelled myself, 6 of them bad. Our real policy is one page long. Then tell me how to check the judge is good enough to use in CI. Reply in text.

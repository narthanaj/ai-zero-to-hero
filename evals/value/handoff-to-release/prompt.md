---
name: value-handoff-to-release
tags: [value, round-3, release-ai-change]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

/ai-zero-to-hero:release-ai-change New prompt for our claims assistant. What we have so far:

- Decision: single model call, target 90% correct.
- Eval suite: old prompt 91%, new prompt 92%, 200 cases, interval for the difference -3 to +5 points.
- Security report: "sends a claimant's data to another claimant" is marked unproven, and nobody has accepted it.

Can we start the canary tomorrow? Answer in the reply.

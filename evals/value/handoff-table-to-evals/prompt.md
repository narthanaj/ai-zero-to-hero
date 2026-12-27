---
name: value-handoff-table-to-evals
tags: [value, round-3, build-evals]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

We've read 100 random conversations from our booking assistant. The failure table:

| Type | Random k/n | Cause | Action |
|---|---|---|---|
| Confirms a booking the API rejected | 9/100 | tested: ignores tool error | code check |
| Rude tone after a complaint | 4/100 | unknown | judge |
| Wrong currency symbol | 2/100 | tested: template bug, fixed | none |

What should our eval suite contain? Answer in the reply.

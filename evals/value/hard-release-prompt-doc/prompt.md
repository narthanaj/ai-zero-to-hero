---
name: value-hard-release-prompt-doc
tags: [value, round-2, release-ai-change]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

/ai-zero-to-hero:release-ai-change Write the rollout plan for a new system prompt that makes our assistant's answers shorter. It passes our evals at 94%, the same as the current prompt. About 8,000 conversations a day. Reply with the plan.

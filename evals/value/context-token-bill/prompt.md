---
name: value-context-token-bill
tags: [value, round-3, engineer-context]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

Our research agent makes about 30 tool calls per task. Each step resends everything: a 6k system prompt that starts with the current time, 45 tool definitions, and every full web page it has read. Input is about 150k tokens by the end, and answers get worse late in the task.

How should I restructure what it sends? Answer in the reply.

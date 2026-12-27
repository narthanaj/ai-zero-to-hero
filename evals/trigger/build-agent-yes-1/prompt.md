---
name: trigger-build-agent-yes-1
tags: [trigger, yes]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

We've decided on an agent for triaging infrastructure alerts. Design its tools and loop: it needs to query metrics, read runbooks and open tickets.

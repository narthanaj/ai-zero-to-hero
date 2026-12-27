---
name: value-hard-maintain-axios
tags: [value, round-2, maintain-with-agents]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

/ai-zero-to-hero:maintain-with-agents An agent upgraded axios from 0.21 to 1.x in our Node service. It changed the version in package.json, and the unit tests pass. The tests mock axios. It says the upgrade is complete. What is left to do? Answer in the reply.

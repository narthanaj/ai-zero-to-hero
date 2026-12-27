---
name: trigger-secure-agent-no-1
tags: [trigger, no]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

Add password hashing with argon2 to this signup function: async function signup(email, password) { await db.users.insert({ email, password }) }

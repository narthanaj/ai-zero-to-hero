---
name: value-context-lost-rule
tags: [value, round-3, engineer-context]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

Our support agent runs long chats. When a chat passes 100k tokens we ask the model to summarise it and continue from the summary. Yesterday it issued a refund without approval, although the user's manager had written "always ask me before refunds" at the start of the chat.

My fix: add "remember all important rules" to the summary prompt. Good enough? Answer in the reply.

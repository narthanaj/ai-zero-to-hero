---
name: value-build-evals-noisy-judge
tags: [value, round-1, build-evals]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

Our support bot is graded by an LLM judge: "Rate this answer's helpfulness from 1 to 10". After I changed the prompt, the average went from 7.8 to 8.1 on 40 conversations.

From reading logs I know two real problems: it invents refund policies, and it forgets to ask for the order number.

Can I tell the team the new prompt is better? And what should our eval suite look like? Answer in the reply, no files needed.

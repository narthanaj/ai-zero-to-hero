---
name: value-hard-build-agent-crm-tools
tags: [value, round-2, build-agent]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

We've chosen a single agent for our sales team. Write the tool definitions (name, description, parameters, what comes back) that it should get for our CRM. The API has: GET /contacts?page=, GET /contacts/{id}, GET /companies/{id}, GET /deals?contact_id=, GET /activities?contact_id=, POST /activities, PATCH /deals/{id}, POST /emails/send, GET /users, GET /pipelines.

Typical requests: "What's the latest with Acme?", "Log my call with Dana and move the deal to negotiation". Reply in text.

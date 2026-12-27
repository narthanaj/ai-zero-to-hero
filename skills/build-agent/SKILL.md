---
name: build-agent
description: Designs and builds an LLM agent with bounded loops, usable tools, durable state and safe retries. Use when an agent has been chosen and needs building or restructuring, when designing its tools or an MCP server, or when long runs lose state, fail to resume or repeat side effects.
---

# Build agent

Outcome: one agent that finishes checkable tasks, stops when it cannot, and performs each external action once, even if killed and resumed. This prevents lost state and duplicate side effects.

With no decision showing that a single call or coded workflow falls short, call `choose-approach` first. If the user has already decided, name the simpler option in one sentence, then build theirs.

**Short path.** For a read-only agent that finishes in one session and one context window, skip step 2 and the crash tests. Step 5 still applies if it reads untrusted content or holds real credentials. For one tool change or bug, go to the step that owns it, then run the matching checks in step 6. Add step 2 if it touches a write, and step 5 if it adds a write, credential or untrusted content.

## 1. Fix the shape

Write a half-page design in the project or the reply:

```
Task and finish check: <the external state that proves success>
In code: <every step that must always happen>
Model decides: <only what needs judgement>
Tools: <name, user task, read | reversible write | irreversible write>
Limits: <steps, time, spend, consecutive errors per tool>
State: <what survives a crash, and where>
Agents: one | <more, with the measured reason>
```

- Put mandatory steps (validate, save, notify, open the PR) in code around the loop.
- Use one agent and one writer. For more, call `choose-approach` for the evidence needed. Validate a typed result at every handoff.

**Done when** each line is filled, and any second agent has a measured reason or is marked as the user's choice.

## 2. Make side effects safe to repeat

Assume any step can run twice, even under a durable execution framework.

1. Give each external write a key made by code, not from model text, saved before the first attempt and reused on every retry. The **receiving** service must enforce it; if it cannot, use a fallback from durability.md.
2. Do one side effect per step, after any approval pause.
3. A timeout means "unknown", not "failed". Look up the outcome or retry with the same key.

Open [durability.md](references/durability.md) if any write is irreversible, a receiver does not enforce idempotency keys, a run pauses for a person, or you use a workflow or checkpoint framework.

**Done when** each write lists its key and what rejects the duplicate, or its fallback, or is recorded as unprotected with the user's agreement.

## 3. Build few, task-shaped tools

In every test from here on, stub external writes or use test accounts, and ask the user before any test touches a live system.

- Name a tool for a user's task, not an API endpoint. Merge chained calls. For a document search tool, suggest `/build-retrieval`.
- Put constraints in the schema (enums, required fields), and say where each ID comes from.
- Return only needed fields, with readable names beside IDs. When truncating, say how to narrow the request.
- Return failures to the model as results: what was wrong, a valid example, and one of retry, wait or do not retry.
- Answer every parallel call. Run at most one state-changing call per batch and reject the rest recoverably: they were chosen against old state.

Open [tools-and-mcp.md](references/tools-and-mcp.md) before writing an MCP server, passing about 10 tools, or fixing wrong tool choices. The MCP protocol changed in 2026: do not write from memory.

**Done when** every tool has a tested success and a tested failure whose message tells the model what to do next, or is listed as "could not run" with why.

## 4. Bound the loop

- Enforce limits on steps, time and spend in code. Ask the user to agree the spend limit.
- After about 3 consecutive errors from one tool (practitioner guidance), change strategy or stop. Detect the same call repeated with the same arguments and result.
- When the model says it is finished, run the finish check against real state. On failure, return the evidence to the loop.
- End every run with one named outcome: done, blocked, limit reached or needs a person.
- Keep failed actions in the context. Log every call, result, token count and stop reason under one run ID.

If work spans sessions, open [long-runs.md](references/long-runs.md). If the agent forgets rules or nears its context limit, call `engineer-context`.

**Done when** a scripted fake model triggers each limit and a false "finished", and each run ends with the right outcome, or the test is listed as "could not run" with the reason.

## 5. Secure it

Call `secure-agent` before the agent gets real credentials, untrusted content or write access.

**Done when** `secure-agent` has been applied, or the design says the agent has none of the three, or the pass was declined or unavailable and the report says "not secured". An unsecured agent gets none of the three.

## 6. Prove it

Use a scripted model first, then real model calls under a spend cap.

1. Run the failure tests from steps 3 and 4.
2. If the agent writes: kill it before, during and after each write, resume, and count effects at the receiver. Expect exactly one, or at most one plus an "outcome unknown" report where the design stops as unknown. For an unprotected write, report the count.
3. If it pauses or spans sessions: restart the process during the pause, and resume an old session.
4. Run realistic multi-step tasks several times each. Grade the final state, not the closing message. Call `build-evals` for the suite.
5. Read the transcripts, including passes. If unclear, call `error-analysis`.

Report passes per task and trial, cost and each test result. Suggest `/release-ai-change` before rollout, then `/operate-ai-system`.

**Done when** every applicable test has a result or is listed as "could not run" with the reason.

Before relying on a provider limit, beta header or MCP revision, check [current-facts.md](references/current-facts.md) and open its source.

## Teach

After the design is agreed, ask once: "The process dies just after the payment succeeds but before that is saved. What happens on resume?" Reveal it with the kill test in step 6. For a read-only agent, ask what stops a search that never succeeds, and reveal it in step 4. Skip on "just ship".

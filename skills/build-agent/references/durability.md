# Durability

Open when a write is irreversible, a receiver does not enforce idempotency keys, a run pauses for a person, or you use a workflow or checkpoint framework.

## What frameworks do and do not promise

They resume from a saved step, not the exact line. A step that finished its work but died before recording it runs again. "Completed once" describes the framework's history, not what the outside service saw.

## Idempotency

1. When the model requests a write, code saves the intended action with a new key, then executes it. Retries read the saved record.
2. Key on the run and the step: stable across retries, different for a genuinely new action. In Temporal, use Workflow Run ID plus Activity ID.
3. If a whole run can be started again for the same request, the run ID changes and so does the key. Use a business key for that case, such as `refund:<order>:<request>` (judgement).
4. The same key with different arguments is an error. Surface it (judgement).
5. Confirm how long the receiver remembers keys. It must outlast the longest pause and retry window (judgement).

If the receiver has no idempotency support, use the first that fits (judgement):

- a unique constraint, or an upsert, in a database you control, in the same transaction as the write;
- your own reference stored on the remote object, and a lookup by it before retrying. Two concurrent attempts can still both pass the lookup, so allow only one worker per action;
- no automatic retry: stop as "outcome unknown" and ask a person to check.

A "sent" flag written after the call does not solve this; the crash can land between the two.

## Retries

- Retry timeouts and temporary failures with backoff and a cap. Return validation and permission errors to the model at once.
- Retry at one layer. SDK, framework and agent retries multiply each other (judgement).
- When the outcome is unknown, do not let the model issue a fresh call. That creates a new key, so code resolves the old one first (judgement).
- Keep lookup, model call and write in separate steps, so a late failure does not repeat the earlier ones. Replaying from an old checkpoint runs later model and API calls again.

## Approval pauses

- Save the exact action, its arguments, its key and who may approve. On approval, execute that saved record. Do not ask the model to produce the action again.
- Changed arguments need a new approval.
- After the pause, read the external state again. If it has changed enough to affect the decision, return to the person.
- Define what rejection and expiry do. Neither may leave the run waiting forever (judgement).
- Ask only for irreversible or high-stakes actions. Claude Code users approved 93% of permission prompts, so frequent prompts stop being a control.

## LangGraph

- Resuming restarts the node from its first line. Put side effects after `interrupt()` or, better, in a separate node, and keep them idempotent.
- Answers are matched to interrupts by order. Never reorder them or skip one conditionally.
- Keep `interrupt()` outside a broad `try/except`, which swallows the pause.
- Use a database-backed checkpointer, and the same thread ID on resume.
- Choose `sync` durability when a lost step is costly. `async` has a small loss window, and `exit` cannot recover from a crash mid-run.

For another framework, find the answers in its docs before writing steps: where it saves, what reruns on resume, and what identifies a retry.

## Crash test

Use a stub receiver that records every effect and enforces keys as the real one does. Force each case, then resume:

| Kill or fail | Expected |
|---|---|
| Before the call | One effect |
| After the receiver commits, before the response | One effect |
| After the response, before it is saved | One effect |
| While waiting for approval | Still waiting; approving gives one effect |
| Approval delivered twice (judgement) | One effect |
| Same run resumed by two workers (judgement) | One effect |

Where the design is "stop as unknown", expect at most one effect and a clear report. Then check in the real service's test mode that it rejects a duplicate key, since a stub proves only your side.

**Done when** every applicable row was run and the effects were counted at the receiver, not in the agent's log.

## Sources

- https://docs.temporal.io/activity-definition
- https://docs.langchain.com/oss/python/langgraph/interrupts
- https://docs.langchain.com/oss/python/langgraph/checkpointers
- https://www.anthropic.com/engineering/claude-code-auto-mode
- https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/I4_agent_security.md

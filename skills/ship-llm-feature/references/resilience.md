# Resilience

Open before writing streaming, chat history, a stop button, a background job, or a custom retry policy.

## Time budget

Write the user-facing deadline first, then fit attempts inside it: `timeout x attempts + backoff <= deadline`. SDK defaults rarely fit an interactive route: some allow several attempts of many minutes each.

A stream needs three limits, because a request timeout may cover only the wait for headers:

- time to first event;
- idle time between events, set above the provider's documented keep-alive interval;
- an overall deadline through an abort signal.

## Retry at one layer

Three job attempts with two SDK retries each can send nine requests, and failed requests may still count against rate limits. If a queue owns retries, set the SDK's to 0.

| Class | Examples | Action |
|---|---|---|
| Retry | Rate limit, overload, connection error, 5xx | Honour `retry-after`, else backoff with jitter. If the wait passes the deadline, fail or defer |
| Ramp down | Errors asking for a slower ramp | Cut concurrency, then raise it gradually |
| Stop and alert | Spend or billing cap (often a 429), 400, 401, 403 | No retry; tell the owner |

Read the error code before the status, or a spend-cap 429 is retried until the queue is exhausted.

Never auto-retry once the user has seen streamed text, unless the UI clears that message. Replaying a tool that has side effects needs your own idempotency key; do not assume the provider offers one.

Size output limits per provider: OpenAI warns that an oversized limit can trigger rate limits. Anthropic says a high one has no rate-limit cost, and counts thinking tokens against it, so leave room.

## Streams

The 200 status is sent before the first token, so later failures look different:

- An error arrives as an event in the stream. Branch on its type. Anthropic's SDK does not retry it, and handlers for a status-based error class do not match it.
- A dropped connection may send nothing at all. A stream is complete only after its terminal event **and** a stop reason.
- AI SDK turns stream errors into parts and callbacks, so `try/catch` alone misses them.

## Stop or resume: choose per route

- **Cancellable**: forward the request's abort signal to the model call and save the partial text on abort. A stop button that only closes the browser connection may leave generation running and billed. Check that the host passes disconnects through.
- **Resumable**: do not tie generation to the connection. Persist an active stream id, and stop through an authenticated endpoint that checks that id.

In AI SDK these conflict. Pick one, record why, and test it.

## Conversation state

1. Your database holds the transcript. Provider-side conversation ids can expire, so treat them as an optimisation and test a turn with the id removed.
2. Save the user message and an "in progress" status before the call. Finish with complete, cancelled or failed, plus any partial text.
3. Accept only the new message from the client and load history on the server. Client-sent history can be forged.
4. Keep non-text blocks (thinking, tool calls and results) unchanged. On current Claude models, dropping or editing them can cause a 400.
5. Resend instructions and tools every turn unless the docs say they persist. Set the provider's storage option explicitly.
6. Store messages in a form that keeps JSON key order. Reordering (Postgres `jsonb`) causes prompt cache misses.
7. When history nears the window, call `build-agent` and follow its `long-runs.md` on shrinking context and keeping the user's standing rules.

Cap every continuation loop with a maximum count and a token budget.

## Faults to test

Use fakes for: rate limit with `retry-after`, spend-cap 429, and 5xx before the reply. Add those the route has: error event mid-stream, silent disconnect, user stop, page reload mid-reply. Assert the attempt count as well as the outcome.

## Sources

- https://platform.claude.com/docs/en/api/handle-errors
- https://platform.claude.com/docs/en/api/rate-limits
- https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript
- https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting
- https://developers.openai.com/api/docs/guides/rate-limits
- https://developers.openai.com/api/docs/guides/conversation-state
- https://ai-sdk.dev/docs/advanced/stopping-streams
- https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-message-persistence

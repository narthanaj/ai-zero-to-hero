# llm-app-engineering-core

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

A production LLM call is a multi-outcome operation, not a function returning JSON. Check the stop reason before parsing, validate locally even under strict schemas, and cap retries at one layer.

Provider schema subsets differ sharply: Anthropic rejects numeric bounds and recursion, OpenAI rejects allOf and requires every key, and Gemini silently ignores some keywords. Evidence on format harm is contested. Losses are clearest in small open-weight models and depend on prompt and field order; frontier evidence is thin.

Memory-written code is probably stale:
- AI SDK 7 renamed much of its surface.
- Anthropic API version 2026-10-21 removes temperature, top_p and top_k.
- OpenAI's Assistants API and Evals platform are past their shutdown dates.
- Gemini recommends the Interactions API.

In AI SDK, abort and resume conflict, so choose per route. Use fakes and replay on every PR, live contract checks on SDK or model changes, and evals for quality.

Limits: code patterns are assembled from docs and were not run. Most API facts are vendor documentation, some read through a summarizing fetch tool. Testing evidence is mostly small-vendor. An auto-mode block on searching a saved copy of Anthropic's errors page left part of that page unread.

## Findings

### 1. [strong] [CONFIRMED]

Anthropic docs: parse JSON output only when stop_reason is end_turn, and a strict tool's input only when it is tool_use. Refusals return HTTP 200 and may not match the schema. Models later than Claude 5.5 can also return schema_enforcement_failed (HTTP 200, billed; a 400 on Bedrock). The SDK does not retry that, and parse() can raise an error that does not name the stop reason.

Fact-check note: All parts are stated on the page. The Bedrock 400 becomes a stream error when streaming. parse() raises only when the JSON is cut short; with no text block, parsed_output is null. Vendor source, authoritative for its own API.

- Rule: Branch on stop_reason before JSON.parse. For schema_enforcement_failed: discard the response, run none of its tool calls, keep it out of history, resend once, then check prompt/schema conflict, then log or route to a person. Use messages.create() plus an explicit check, or catch parse() errors.
- Source: https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting (undated live doc, opened 2026-12-26)

### 2. [strong] [CORRECTED]

Anthropic's schema subset returns 400 for recursive schemas, oneOf, not, minimum/maximum/multipleOf, minItems above 1, other array bounds, and most non-JSON-Schema keywords such as nullable. minLength/maxLength are accepted but not enforced. z.record() or dict fields become objects that can only return {}. The explicit limit is 256 strict tools per request, with a 180 s compile timeout.

**Corrected by fact-check, use this instead:** Recursion returns 400 only via $defs/definitions. A root reference ("$ref": "#") is accepted though unsupported, and can end in schema_enforcement_failed. So acceptance does not prove a schema is non-recursive. The other claims match, including 256 strict tools and the 180 s timeout. The empty-object map conversion is Python/TypeScript; Java and Ruby SDKs raise an error.

- Rule: Use the SDK zod/pydantic helper, which moves unsupported constraints into descriptions and, where it validates responses, checks them client-side. Replace maps with an array of {key,value}, trees with a flat array carrying parent ids, and nullable with a type list including null. Re-check lengths and ranges in code.
- Source: https://platform.claude.com/docs/en/build-with-claude/structured-outputs/schema-rules (undated live doc, opened 2026-12-26; differs for Claude 5.5 and earlier)

### 3. [strong] [CORRECTED]

OpenAI strict mode: the root must be an object (no top-level anyOf, e.g. from a discriminated union), every property must be in required, and additionalProperties must be false. allOf, not, if/then/else and dependent* are unsupported. Numeric, string and array bounds plus recursion are supported, except that several bounds are unsupported on fine-tuned models. Documented limits: 10 nesting levels, 5,000 properties, 1,000 enum values.

**Corrected by fact-check, use this instead:** The 5,000-property limit applies separately to the root schema and to each definition, not to the whole schema. The rest matches: object root, all keys required, additionalProperties false, listed unsupported keywords, recursion, bounds, 10 nesting levels, 1,000 enum values per schema, fine-tuned exceptions.

- Rule: Do not assume one schema is portable. Keep a portable core (object root, all keys required, null for absent, additionalProperties false, no recursion, no reliance on bounds), wrap unions in a property, and run a per-provider schema acceptance test in CI.
- Source: https://developers.openai.com/api/docs/guides/structured-outputs (undated live doc, opened 2026-12-26)

### 4. [strong] [CONFIRMED]

Gemini structured output is now documented on the Interactions API using response_format {type:'text', mime_type:'application/json', schema}. Recursion, minimum/maximum and minItems/maxItems are listed as supported. minLength, maxLength, uniqueItems, contains and allOf are among keywords ignored or not enforced, some silently stripped. Combining with tools is preview for Gemini 3 and 4 series.

Fact-check note: Examples use interactions.create with the stated response_format. Numeric and item bounds and recursion are supported. minLength, maxLength, uniqueItems and contains are stripped without error; allOf is ignored. Tool combination is preview for Gemini 3 and 4. Read through a summarizing fetch.

- Rule: On Gemini, a schema being accepted does not prove a constraint is enforced. Always validate the parsed value with the original Zod or Pydantic schema.
- Source: https://aistudio.google.com/docs/structured-output (undated live doc, opened 2026-12-26)

### 5. [contested] [not checked]

Whether format constraints hurt quality is contested. Tam et al. (2024) report significant reasoning decline. dottxt, which sells structured-generation tooling, re-ran three tasks on Llama-3-8B with matched prompts and found structured equal or slightly better (GSM8K 0.78 vs 0.77), without significance tests.

- Rule: Never cite either result as settled. Measure format-on versus format-off on your own task with matched prompts before accepting or rejecting constraints.
- Source: https://blog.dottxt.ai/say-what-you-mean.html (undated; responds to an August 2024 paper)

### 6. [moderate] [CONFIRMED]

The Format Tax (2026) found an average change of -3.9 pp from the format prompt versus -1.6 pp from grammar-constrained decoding across six 3B-32B open-weight models. Constrained decoding raised format validity from 55.7% to 92.2% while accuracy went from 57.3% to 55.7%. Answer-then-reformat gained 6.8 pp on average but roughly doubled tokens. Results for four small closed models were mixed.

Fact-check note: All numbers match. Accuracy and validity cover MATH-500, GPQA-Diamond and ZebraLogic with thinking off; freeform accuracy was 61.5%. The paper does not state the denominator for +6.8 pp; its Table 5 is consistent with all 72 comparisons. Preprint; no independent replication checked.

- Rule: For small or self-hosted models on reasoning-heavy tasks, test 'reason freely, then format in a second call'. For extraction and classification, start with one constrained call. Do not extend these numbers to frontier models or to function calling.
- Source: https://arxiv.org/html/2604.03616v1 (2026-04)

### 7. [moderate] [not checked]

Structure Tax (AACL-IJCNLP 2026) concludes that schema design drives the loss: reasoning-first field order matches or exceeds free-form accuracy, while answer-first causes steep drops, particularly in smaller models. Only the abstract was read. Separately, Anthropic warns that a property asking for the model's step-by-step reasoning may trigger a reasoning_extraction refusal, and says to ask for a short explanation instead.

- Rule: Order fields evidence or short rationale first, verdict last. On Claude, name it something like 'rationale: brief explanation', never 'chain_of_thought' or 'step by step reasoning', and rely on built-in thinking for the real reasoning.
- Source: https://arxiv.org/abs/2610.12056v1 (2026-10-08)

### 8. [moderate] [CONFIRMED]

A hard schema can turn visible format failures into valid but wrong output. In The Constraint Tax, a calendar tool-call task on Qwen 1.5B fell from 91.5% to 48.0% executable accuracy while schema validity was 100% in both modes. The task is synthetic and that result comes from one small model.

Fact-check note: Qwen2.5-1.5B-Instruct: 91.5% versus 48.0% executable accuracy, both modes 100% schema-valid, 200 synthetic examples per mode. 102 of 104 hard-schema errors were wrong durations only, so this is a narrow failure. No other model was tested on this task.

- Rule: Report schema validity, answer correctness and valid-but-wrong rate as separate metrics. A 100% parse rate is never a quality gate.
- Source: https://arxiv.org/html/2605.26128v1 (2026-05)

### 9. [strong] [not checked]

Anthropic: a required but non-nullable field can make Claude invent a value, and an optional property may be skipped even when the input has a value. An array can stop after its first item when the last property of each item is long free text; listing a short required property after it is the documented fix.

- Rule: Make every field required and nullable where the input may lack it. End each array item with a short required field. Add test inputs with missing values and with three or more items.
- Source: https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting (undated live doc, opened 2026-12-26)

### 10. [strong] [CONFIRMED]

After a stream starts, HTTP 200 has already been sent, so Anthropic errors arrive as error events and the SDK does not retry. Status-based branches such as RateLimitError do not match them; error.type must be checked. A dropped connection sends no error event at all.

Fact-check note: Page says the 200 is already returned, the SDK does not retry, and branches for a status or one code's class do not catch error events, so check error.type. It also says no error event arrives when the connection drops mid-stream.

- Rule: In stream handlers, branch on err.type (for example overloaded_error), and treat the stream as complete only after a terminal event and stop reason. Test three cases: failure before the stream, an error event mid-stream, and a silent disconnect.
- Source: https://platform.claude.com/docs/en/api/handle-errors (undated live doc, opened 2026-12-26)

### 11. [strong] [CONFIRMED]

The Anthropic TypeScript SDK defaults to 2 retries (3 attempts) on connection errors, timeouts, 408, 409, 429 and 5xx, with a 10-minute timeout per attempt. For streams, timeout covers only the wait for headers; a separate streamIdleTimeout defaults to 5 minutes. Non-streaming calls with max_tokens above 21,333 throw before sending unless a timeout is set.

Fact-check note: All defaults match. Two caveats for the rule: setting any timeout turns off the 21,333 max_tokens guard, so the advised per-route timeout removes that protection. On Node, fetch has its own 5-minute limit, so raising streamIdleTimeout alone is not enough.

- Rule: Set the timeout explicitly per route and budget worst case as timeout x (maxRetries + 1) plus backoff. For streams, also set an idle limit and an overall AbortSignal deadline. Stream anything above 21,333 max_tokens.
- Source: https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript (undated live doc, opened 2026-12-26 (SDK 1.x era))

### 12. [strong] [CONFIRMED]

Not every 429 is retryable. Anthropic's monthly spend-cap 429 has error_code enforced_spend_limit_reached and no retry-after; ramp_limit_exceeded needs a gradual ramp; a self-set spend limit returns 400. OpenAI likewise returns 429 for billing and spend errors, says to check error.code first, and says never to replay a stream you have begun reading.

Fact-check note: Spend-cap 429 has enforced_spend_limit_reached and no retry-after; ramp_limit_exceeded and the self-set-limit 400 also match. OpenAI's rate-limits guide supports the billing/spend 429, error.code and stream-replay claims. Exception: a Claude Code workspace limit can return 429 with retry-after.

- Rule: Classify as retry (rate limit, overload, connection), ramp down (ramp_limit_exceeded, slow_down), or stop and alert (spend or billing, 400, 401, 403). Honour retry-after, then use bounded backoff with jitter. If the wait exceeds the deadline, fail or defer.
- Source: https://platform.claude.com/docs/en/api/rate-limits (undated live doc, opened 2026-12-26)

### 13. [strong] [CONFIRMED]

Retries multiply across layers: OpenAI's guide notes that three worker attempts with two SDK retries each can produce nine requests, and that failed requests can still consume per-minute limits. It also says an oversized output-token limit can trigger rate limits, whereas Anthropic says a higher max_tokens has no rate-limit downside.

Fact-check note: Guide says three worker attempts with two SDK retries each can send nine requests, unsuccessful requests can count toward per-minute limits, and too high an output limit can cause rate-limit errors. Anthropic's rate-limits page says higher max_tokens has no rate limit downside.

- Rule: Give exactly one layer ownership of retries; if a job queue retries, set SDK maxRetries to 0. Size max output tokens tightly on OpenAI, and leave generous headroom including thinking tokens on Anthropic.
- Source: https://developers.openai.com/api/docs/guides/rate-limits (undated live doc, opened 2026-12-26)

### 14. [strong] [CONFIRMED]

In AI SDK, stop() in the browser aborts only the HTTP request. The docs say to pass abortSignal: req.signal to cancel generation, and that on Vercel this needs the Node.js runtime plus supportsCancellation: true per function. They warn that abort breaks stream resumption. The resume guide instead describes a dedicated server stop endpoint, with Redis and a persisted activeStreamId.

Fact-check note: Page supports the req.signal, Node.js runtime, supportsCancellation and abort-versus-resume claims. The separate resume guide (ai-sdk.dev/docs/ai-sdk-ui/chatbot-resume-streams) supports the stop endpoint, Redis and activeStreamId; it says client aborts are treated as disconnects when resumption is enabled.

- Rule: Choose per route: (a) cancellable - forward req.signal and save partials in onAbort; or (b) resumable - do not tie generation to req.signal, persist activeStreamId, and stop through an authenticated endpoint that compares stream ids. Do not combine resume: true with client abort.
- Source: https://ai-sdk.dev/docs/advanced/stopping-streams (undated live doc, opened 2026-12-26 (AI SDK 7 API names))

### 15. [strong] [not checked]

AI SDK persistence docs: send only the last message, load history on the server, run validateUIMessages, store UIMessage rather than ModelMessage, save in onEnd with originalMessages passed, and use stable server-generated assistant ids. Calling result.consumeStream() without awaiting lets the stream finish and save after a client disconnect. With prompt caching, use key-order-preserving storage (Postgres json or text, not jsonb).

- Rule: Treat client-sent history as untrusted. Persist the user message and an in-progress status before the model call, and finalize in onEnd. Decide deliberately between consumeStream (finish and save) and abort (stop spending).
- Source: https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-message-persistence (undated live doc, opened 2026-12-26)

### 16. [strong] [CONFIRMED]

Provider-managed state has different lifetimes. OpenAI response objects are kept 30 days by default, Conversations items are exempt from that limit, all prior tokens in a previous_response_id chain are still billed as input, and top-level instructions do not carry over. Gemini Interactions store by default: 55 days on paid, 1 day on free; tools, system_instruction and generation_config must be resent each turn.

Fact-check note: OpenAI: 30-day default, Conversations exempt, chained input tokens billed, top-level instructions apply per request. A developer message in the first input does persist. Gemini's interactions overview confirms store=true by default, 55 days paid, 1 day free, and the three interaction-scoped parameters.

- Rule: Keep your own database as the system of record and treat provider ids as an optional optimization that can expire. Set store explicitly on every call, resend instructions and tools each turn, and test replay with the provider id removed.
- Source: https://developers.openai.com/api/docs/guides/conversation-state (undated live doc, opened 2026-12-26; Gemini facts from https://aistudio.google.com/docs/interactions-overview)

### 17. [strong] [CONFIRMED]

AI SDK 7 requires Node 22+ and is ESM-only. Changes include stepCountIs to isStepCount, system to instructions (deprecated alias), onFinish to onEnd, fullStream to stream, experimental_output to output, and result.toUIMessageStreamResponse() to toUIMessageStream plus createUIMessageStreamResponse. System messages inside messages are rejected by default, and usage now covers all steps. Docs route structured output through generateText with Output.object.

Fact-check note: All renames match. Breakage differs: experimental_output is removed, while system, onFinish, fullStream and toUIMessageStreamResponse still work as deprecated. System messages can be re-enabled with allowSystemInMessages. The structured-data page confirms generateText with Output.object and that structured output counts as a step.

- Rule: Read the installed ai version in package.json before writing code. On v7, use the new names, run npx @ai-sdk/codemod v7 and review its diff. Count structured output as a step when setting stopWhen, because the default is a single step.
- Source: https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0 (AI SDK 7; undated page, opened 2026-12-26)

### 18. [strong] [not checked]

Deterministic doubles are first-class. AI SDK 7 ships MockLanguageModelV4 from ai/test and simulateReadableStream from ai. Pydantic AI ships TestModel (schema-valid arbitrary data that ignores pattern), FunctionModel for argument-dependent branches, agent.override, and a global ALLOW_MODEL_REQUESTS = False guard.

- Rule: Unit-test code you own (prompt assembly, parsing, stop-reason branches, retry classes, tool routing, UI state) with fakes, and block live requests globally in the unit suite. Use FunctionModel or a scripted mock, not TestModel, when tool argument values matter.
- Source: https://pydantic.dev/docs/ai/guides/testing/ (undated live doc, opened 2026-12-26; AI SDK mocks from https://ai-sdk.dev/docs/ai-sdk-core/testing)

## Failure modes

- Parsing before checking the stop reason: refusal, max_tokens or schema_enforcement_failed output is treated as a JSON bug and blindly retried.
- Reading the first text block when server tools are used. Anthropic says to read the last text block, and that its Python and TypeScript parse helpers read the first.
- Treating schema-valid as correct, so valid-but-wrong values reach the database.
- Using z.record() or dict in an Anthropic schema and always getting {} back.
- Assuming a constraint is enforced because the schema was accepted (Gemini length keywords, Anthropic minLength/maxLength).
- Sending many generated schema variants. Anthropic compiles after any schema change, including a description edit, and can return 429 schema_compilation_rate_limit_exceeded.
- Putting personal health data in schema property names, enums or patterns. Anthropic caches schemas separately, without the same PHI protections.
- Validating partial streamed objects as if final, or triggering side effects from them. AI SDK partialOutputStream cannot be schema-validated, and Pydantic AI runs validators on every partial unless ctx.partial_output is checked.
- Expecting try/catch alone to catch AI SDK streaming errors. They become stream parts, so handle onError or part.type 'error'.
- Idle timeouts at or below 30 seconds on structured streams. Anthropic says pings can be 30 seconds apart.
- Stacked retries in queue, framework and SDK multiplying cost and worsening throttling.
- Retrying a spend-cap 429 until the job queue is exhausted.
- Assuming the stop button stops billing when the server never receives or forwards the abort.
- Combining resume: true with client abort in AI SDK.
- Saving a stale client snapshot over a newer server-written message after a stop request.
- Relying on previous_response_id as the only copy of a conversation, then losing it at retention expiry.
- Assuming instructions carry over in an OpenAI response chain or a Gemini interaction chain. They must be resent.
- Appending only text to history and dropping thinking or tool blocks, or editing earlier turns. Current Claude models can then return 400.
- Handwritten fixtures masking a prompt regression, or cassettes going stale while CI stays green.
- OUTDATED (AI SDK): stepCountIs, system, onFinish, fullStream, experimental_output, result.toUIMessageStreamResponse(), maxTokens, LanguageModelV2 mocks, require('ai'). The last-mentioned maxTokens and V2 mock items come from search-result summaries of upgrade PRs, not the migration guide.
- OUTDATED (Anthropic): temperature/top_p/top_k (400 on API version 2026-10-21), assistant prefill (400 on Claude 4.6 and later), thinking type enabled with budget_tokens (400 on 4.7 and later), forced tool_choice any/tool on models that do not support it, and output_format as a raw parameter instead of output_config.format.
- OUTDATED (OpenAI): Assistants API (shut down 2026-08-26), response_format on Responses (now text.format with name/strict/schema flattened), reusable prompts and the Evals platform (shutdown date 2026-11-30), and gpt-4o, gpt-4o-mini and gpt-4.1 (shutdown 2027-01-14).
- OUTDATED (Gemini): starting new projects on generateContent. Google calls it legacy but fully supported, and it is still the route for batch.
- Deploying long streams without checking platform limits. Vercel functions default to 300 s, with 800 s maximum on Pro and Enterprise (1800 s in beta), and that includes streaming time.

## Skill ideas

### ship-first-llm-feature (foundation)

Fixes: Beginners stop at a working demo, with stale SDK code and no failure handling, tests, persistence or deployment.

- Pick one narrow single-call feature, such as turning pasted text into a validated typed record. No agent, no RAG.
- Read installed SDK versions from package.json or pyproject.toml, then open the matching live docs before writing any provider call.
- Suggested layout (synthesis, not from one source): src/llm/client.ts (SDK, timeout, retry config), src/llm/<feature>/{prompt,schema,run}.ts, src/llm/outcome.ts, app/api/<feature>/route.ts, tests/unit, tests/contract, evals/<feature>.
- Make run() return a discriminated union: ok | refused | truncated | invalid | rate_limited | unavailable. Routes and UI switch on it exhaustively.
- Raw Anthropic pattern, assembled from docs and not executed: const r = await client.messages.create({model, max_tokens, messages, output_config:{format: zodOutputFormat(Schema)}}); if (r.stop_reason !== 'end_turn') return toOutcome(r); const t = r.content.filter(b => b.type === 'text').at(-1); then Schema.safeParse(JSON.parse(t.text)) inside a try/catch.
- Keep API keys on the server only. Authenticate and rate-limit the route before the model call.
- Write fake-model tests for every outcome before wiring the UI.
- Log request id, model id, stop reason, token usage, latency and prompt version for each call.
- Deploy a preview, confirm the function duration limit exceeds the route's worst-case deadline, then smoke-test the deployed URL.
- Teach step: the learner predicts what happens on refusal, truncation and 429, then triggers each with a fake.

Done when: The deployed URL returns a validated record for a real input; unit tests cover every outcome variant with no network access; a forced truncation shows a designed UI state; and one log line contains request id, stop reason and usage.

### structured-output-contract (practitioner)

Fixes: Schemas that are rejected, silently unenforced, or produce valid-but-wrong data.

- Choose the mechanism: provider JSON schema output for the final answer; strict tools when the model must trigger an action; prompt-and-parse with bounded repair only when the model lacks native support.
- Start from the portable core: object root, all keys required, null for absent values, additionalProperties false, no recursion, no maps.
- Put a brief rationale or evidence field before the verdict. On Claude, never ask for step-by-step reasoning in a field.
- End array items with a short required field, not long free text.
- Re-validate locally with the full Zod or Pydantic schema, then apply business rules (ids exist, totals add up, quotes appear in the source).
- Check the stop reason before parsing. Retry at most once for a schema failure; raise the token limit for truncation; never retry a refusal unchanged.
- Keep schemas static. Do not generate enum values per request unless necessary, and never put sensitive data in the schema.
- If reasoning quality matters on a small model, compare one-call constrained against answer-then-format on your eval set.

Done when: Each target provider accepts the schema in a live contract test; fixtures cover missing values, empty strings, three or more array items, refusal and truncation; and the eval reports validity, correctness and valid-but-wrong rate separately.

### harden-llm-calls (advanced)

Fixes: Multiplying retries, hung requests, retried billing errors, half-written streams and lost conversations.

- Write the route's user-facing deadline first, then set per-attempt timeout and attempts so that worst case fits inside it.
- Name the single layer that owns retries and set the others to 0.
- Classify errors by code or type, not only by status: retry, ramp down, or stop and alert.
- Never auto-retry after the user has seen streamed output unless the UI resets that message. Never replay a tool with side effects without your own idempotency key.
- Choose cancellable or resumable per route and record why.
- Persist the user message and an in-progress status before calling. Finalize with status complete, aborted or failed plus the partial text.
- Keep the canonical transcript in your database, append-only and including non-text blocks. Treat provider state ids as disposable.
- Cap continuation loops such as pause_turn and tool loops with a fixed maximum and a token budget.

Done when: Fault-injection tests pass for 429 with retry-after, spend-cap 429, pre-stream 5xx, mid-stream error event, silent disconnect, user stop, and page reload; measured attempts never exceed the documented cap; and a conversation continues after its provider state id is deleted.

### llm-test-layers (practitioner)

Fixes: Flaky, costly CI that calls live models, or green CI that proves nothing about quality.

- Assign each check: code you own goes in unit tests with fakes; wire format goes in replayed recordings; provider acceptance goes in live contract tests; answer quality goes in evals.
- Block live model requests globally in the unit suite and withhold API keys from that CI job.
- Never assert exact model wording in unit tests. Assert request shape, outcome branch, tool routing and state transitions.
- Scrub credentials and personal data from recordings, review recording diffs like code, and state the reason for each refresh.
- Run live contract tests on SDK, model or schema changes and on a schedule: schema accepted, stop reason present, stream terminates, usage present.
- Run a small eval subset on prompt or model changes, and the full set nightly or before release.
- Add each production failure to the lowest layer that can catch it.

Done when: The unit suite passes with networking disabled and no API key; every stop reason the app handles has a test; a deliberate prompt regression fails the eval; and a deliberate parser bug fails a unit test.

## Best sources

- [Anthropic: Troubleshooting structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting): Most concrete account of post-schema failures, including schema_enforcement_failed, with verified TypeScript and Python samples and a way to trigger the stop reason.
- [Anthropic: Structured outputs schema rules](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/schema-rules): Exact supported and unsupported schema features, compile limits and compile-time errors.
- [OpenAI: Structured Outputs guide](https://developers.openai.com/api/docs/guides/structured-outputs): Numeric schema limits, required-field rule, refusal and incomplete handling.
- [Google: Gemini structured output](https://aistudio.google.com/docs/structured-output): Lists keywords that are ignored rather than rejected, and the current Interactions API shape.
- [AI SDK 7 migration guide](https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0): Best single list of names models get wrong from memory, with codemods.
- [AI SDK: Stopping streams](https://ai-sdk.dev/docs/advanced/stopping-streams): Abort forwarding, onAbort versus onEnd, and the abort/resume conflict.
- [AI SDK: Chatbot message persistence](https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-message-persistence): Server-side validation, stable ids and disconnect handling.
- [Anthropic TypeScript SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript): Precise timeout, retry, idle-stream and long-request semantics.
- [OpenAI: Rate limits](https://developers.openai.com/api/docs/guides/rate-limits): Clear retry order, including retry multiplication and never replaying a started stream.
- [OpenAI: Deprecations](https://developers.openai.com/api/docs/deprecations): Dated shutdown list for detecting stale models and endpoints.
- [The Format Tax](https://arxiv.org/html/2604.03616v1): Separates prompt effect from decoder effect, with stated limitations.
- [Pydantic AI: Testing](https://pydantic.dev/docs/ai/guides/testing/): Clean Python model for fakes and blocking live requests.
- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents): Primary source for starting with direct API calls. Published 2024-12-19, and the page itself notes the tooling landscape has since changed.

## Not found or not confirmed

- Method note: auto mode denied my shell search of a locally saved copy of Anthropic's API errors page, and I did not open that file another way. I later fetched part of the public page again, plus the handle-errors, rate-limits and TypeScript SDK pages. The early part of the errors page (full status list, Retries section) and nearly all of the Anthropic streaming page were not read, so its error-recovery guidance is not covered here.
- Several pages were read through a summarizing fetch tool rather than as raw text, including the OpenAI, Gemini, AI SDK, Pydantic AI and arXiv HTML pages. Check exact wording before quoting.
- None of the code patterns were executed.
- Exact current package versions for ai, openai, @anthropic-ai/sdk, @google/genai, pydantic-ai and zod. Pages gave majors or minimums only (AI SDK 7, @google/genai 2.3.0 or later, Anthropic TypeScript SDK 1.0.0 as first on API version 2026-10-21).
- An official deprecation notice for generateObject/streamObject. The docs only show Output with generateText/streamText; the deprecation claim came from third-party PRs in search results.
- Provider-side idempotency keys for generation requests. The openai-node page did not mention idempotency and I found no documentation of it for Anthropic or Gemini.
- Independent evidence of a format penalty on named frontier models. The studies read cover mostly small models.
- JSONSchemaBench quality numbers. Only the abstract was opened, and it reports none.
- The Chronicle replay paper (arXiv 2609.20625). The PDF was unreadable, so it is not used as evidence.
- A large-company first-party engineering post on record/replay or provider contract testing. The layering advice rests mainly on Agiflow (https://agiflow.io/blog/effective-practices-for-mocking-llm-responses-during-the-software-development-lifecycle, updated 2026-07-04, vendor-interested) and is moderate-to-weak evidence.
- Neutral, current evidence on framework versus raw SDK. The rule offered is judgment: use the raw SDK for one provider and single calls or when you need new provider features on day one; use a framework when you need streaming UI state, provider switching or built-in test doubles.
- Gemini-specific error, retry and rate-limit guidance, which I did not open.
- An official reference repository layout. The proposed layout is my synthesis.

---
name: ship-llm-feature
description: Take an LLM feature from chosen approach to a deployed first version, with current SDK code, a checked schema, handled failures and tests.
argument-hint: "[feature to build]"
disable-model-invocation: true
---

# Ship an LLM feature

Outcome: one deployed LLM feature where every way the call can end has a tested result. This prevents a stale-SDK demo that treats a refusal as a JSON bug.

For a throwaway prototype, do only step 1's docs lookup and step 3's check order, run three real inputs, and stop. For a small change, do the docs lookup if a provider call changes, then only the steps the change touches, then rerun the step 5 tests. Skip the rest, and deploy only if asked.

## 1. Fix the contract and look up the SDK

1. Write the input, output, user, worst wrong answer, deadline and cost limit per request.
2. If nobody has decided that one model call is enough, call `choose-approach`. If the model must choose its own steps, call `build-agent`. If it needs a searchable corpus, suggest `/build-retrieval`.
3. Read the installed SDK version from the lockfile, then open the official docs for that version. Take model ID, output format, stop reasons and error types from them, not memory. Search existing code for the stale names in [current-facts.md](references/current-facts.md).

**Done when** the contract is written and each planned provider call has a doc URL matching the installed version.

## 2. Design the output

For plain prose, record that and go to step 3. Otherwise use native structured output, or a strict tool when the model must trigger an action.

- Object at the root, no extra keys, maps or recursion. Every field required, and nullable where the input may lack it.
- Short evidence or rationale before the verdict.
- Validate again in your code: the full schema, then business rules (ids exist, quotes appear in the source).

Open [structured-output.md](references/structured-output.md) if the schema is large, nested, has unions, targets two providers, or is rejected. Open [multimodal.md](references/multimodal.md) for documents, images or audio, in or out.

**Done when** the schema and rules are in code, with fixtures for a missing value and, for arrays, three or more items; or the output is recorded as prose.

## 3. Build the call boundary

One function per feature makes the call and returns one of a closed set of outcomes:

`ok | refused | truncated | invalid | rate_limited | unavailable | misconfigured` (plus `cancelled` if users can stop it)

Check in this order:

1. API error: classify by error code or type, not status alone. A 429 can mean "wait" or "spend cap reached"; the second is `misconfigured`: alert, never retry. A stream that drops or lacks its terminal event is `unavailable`.
2. **Stop reason, before parsing.** Failures can arrive as HTTP 200. An unknown stop reason is `invalid`, with an alert.
3. Parse, schema, business rules. Any failure is `invalid`.

One layer owns retries; set the others to 0. Worst case, `timeout x attempts + backoff`, must fit the deadline. Resend a schema failure at most once, and never a refusal unchanged. Fix truncation by raising the configured token limit, not by an automatic resend.

Before writing streaming, chat history, a stop button or a background job, open [resilience.md](references/resilience.md).

Log request id, model, prompt version, stop reason, token usage including cached, latency and outcome. Log raw user content only if the user approves.

**Done when** every stop reason and error class in the docs maps to an outcome, and one named layer owns retries.

## 4. Write the prompt and check quality

Say what to return if the answer is missing. Open [prompts-and-caching.md](references/prompts-and-caching.md) when the prompt is long, reused at volume, or has conflicting rules.

Agree the spend with the user, then run about 20 real inputs (judgement), some empty, hostile, very long or unanswerable. Read every output. Call `build-evals` if errors are costly or a score will gate releases, and `error-analysis` if failures are unclear or too many to read.

**Done when** one of these is recorded:

- schema-valid, correct, and valid-but-wrong counts over all inputs, failed calls included (for prose, the correct count alone), accepted by the user;
- the same counts marked "acceptance pending" (no answer yet) or "target unmet" (rejected): do not deploy;
- "quality not measured", if live calls are impossible or the spend is declined.

## 5. Test the outcomes

Write a fake-model test per outcome. Open [test-layers.md](references/test-layers.md) to set up fakes, live contract checks or CI.

**Done when** the unit suite passes with no API key or network, and each step 3 outcome has a test that fails if its branch is removed.

## 6. Wire it up and deploy

- Keep API keys on the server. Authenticate, rate-limit and cap input size before the model call.
- Give each outcome a designed user-facing state. Truncated must not look complete.
- Escape model output, and never pass it unchecked to a shell, query or renderer. If the feature reads untrusted content and can act, call `secure-agent`.
- Set the platform's function limit above the route's worst case.
- Add an off switch, and ask the account owner to set a provider spend limit.

Ask the user, then deploy to a preview and smoke-test its URL with a real input and a forced truncation (a tiny token limit, preview only).

**Done when** both hold:

- Controls: unauthenticated, over-rate and oversized requests are rejected before any model call, the off switch works, and the spend limit is set or reported as outstanding. Mark any that do not apply, with why.
- Smoke test: the URL returns a valid result, the truncation shows its designed state, and both log lines have request id, stop reason and usage. If you cannot deploy or the user declines, run it locally and report "not deployed". With no live calls, run it locally against the fake and report "not deployed, not live-tested".

Report the URL, test results, quality counts, worst-case time, cost and what was not checked. Suggest `/release-ai-change` for rollout and `/operate-ai-system` for monitoring.

## Teach

Just before the step 5 tests, ask once: "The provider returns HTTP 200 and the text will not parse. Name three causes. Which one is worth resending unchanged?" Reveal with the results: refused (no), truncated (only with more room), schema failure (once). Skipping is free; on "just ship", do not ask.

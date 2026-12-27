# Test layers

Open when setting up fakes, recordings, live checks or CI for an LLM feature. Put each check in the cheapest layer that can catch the fault.

| Layer | Catches | Runs | Live calls |
|---|---|---|---|
| Unit tests with a fake model | Bugs in code you own: prompt assembly, parsing, outcome branches, retry class, UI state | Every PR | None |
| Replay of recorded responses | Wire-format handling: real event order, block types, usage fields | Every PR | None |
| Live contract checks | Schema rejected, model retired, SDK drift | SDK, model or schema change, and on a schedule | A few, capped |
| Evals | Wrong or worse answers | Small set on prompt or model change; full set before release | Yes, budgeted |

A first version needs the unit layer and a live contract check. Add replay when you parse raw streams or tool blocks yourself (judgement).

## Fakes

- Use the framework's test model if it has one (AI SDK and Pydantic AI do). Otherwise inject the client and return scripted responses.
- Block live requests globally in the unit suite, and give that CI job no API key. Pydantic AI has a switch, `ALLOW_MODEL_REQUESTS = False`; elsewhere block the network in test setup.
- Pydantic AI's `TestModel` returns schema-shaped filler and ignores the prompt. When argument values decide the branch, use `FunctionModel` or a scripted fake.
- Copy the response shape from the installed SDK's types or a recording. A hand-invented shape only tests your assumption.

Minimum set: one test per outcome, plus missing value, empty text, an unknown stop reason, and valid JSON that breaks a business rule.

## Recordings

- Scrub keys, headers and personal data before saving, and check the file before it is committed.
- Review a recording diff like code, with the reason for the refresh.
- Recordings go stale while CI stays green. Live contract checks cover that gap, so do not rely on replay without them.

## Live contract checks

Agree the spend with the user and set a call cap. Assert structure only: the schema is accepted, the stop reason is the expected one, a stream reaches its terminal event, usage is present, and, if you rely on caching, a second call with the same prefix reads from cache.

Run them on a PR only when it touches the SDK, model or schema, so a provider outage does not block unrelated work (judgement).

## Evals

Call `build-evals` to build the suite. Hand it the inputs, outputs and counts from step 4.

## Prove the layers work

In a scratch copy, seed a fault and see the right layer fail:

1. break the parser: a unit test fails;
2. remove an outcome branch: a unit test fails;
3. if there is an eval, delete a key prompt instruction: the eval fails. If it does not, the eval lacks a case for it or the instruction is not needed.

Add each production failure to the lowest layer that could have caught it.

## Sources

- https://ai-sdk.dev/docs/ai-sdk-core/testing
- https://pydantic.dev/docs/ai/guides/testing/
- https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting
- Layering advice, vendor source: https://agiflow.io/blog/effective-practices-for-mocking-llm-responses-during-the-software-development-lifecycle

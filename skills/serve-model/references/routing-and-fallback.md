# Routing and fallback

Open this when adding a gateway or a fallback model. Provider defaults and error codes are in [current-facts.md](current-facts.md).

This file covers moving between models. For retry timing, error classes and stream handling inside the app, suggest `/ship-llm-feature`.

## 1. Decide what falls back

Fill in this table for the project before writing code. Defaults:

| Failure | Route |
|---|---|
| Rate limit, overload, 5xx, connection error, timeout before output | Fall back once the retry owner's cap is reached |
| Spend cap reached | Stop and alert; use another budget only if the user agreed |
| Invalid request, authentication | No fallback: it would hide a bug |
| Context too long | A model with a larger window, or a tested shortening step |
| Content policy refusal | Its own path, agreed with the user, not the general fallback chain |
| Stream dies after output began | Section 3 |

## 2. Bound the attempts

A gateway adds a retry layer. Name one owner across SDK, gateway and application, and confirm by counting the calls that reach a stub. Count fallbacks in the attempt and time caps. In a wide outage retries add load, so use a circuit breaker or cap retries as a share of traffic.

Check that the fallback can carry the traffic. A second provider with a small rate limit fails as soon as everything moves to it.

## 3. Broken streams

Never append a second model's output to the first one's partial text. Fall back only if the output was buffered out of sight or the partial text is cleared; otherwise stop and show that the answer is partial. If a tool may already have run, do not replay it on the fallback without an idempotency key.

## 4. Pin the gateway

By default a gateway may serve one model name at different precision, from a provider with other data terms, or with a parameter dropped. For OpenRouter:

```json
{"provider": {
  "only": ["PROVIDER_SLUG"],
  "allow_fallbacks": false,
  "require_parameters": true,
  "quantizations": ["fp8"],
  "data_collection": "deny"
}}
```

`order` alone is a preference, not an allowlist. To keep a backup, list each approved provider in `only`, allow fallbacks, and score each one. Strict pins can leave no eligible provider, so test that error too.

For LiteLLM, keep the default `simple-shuffle` in production; its docs advise against usage-based routing for performance reasons.

Keep a conversation on deployments that share a prompt cache, using session affinity where they do not. Stickiness has a cost: in one Anthropic incident it concentrated a routing fault on the same users, so watch quality by server pool and by user, not only the average.

## 5. Qualify each fallback

- It runs the same task evals, with its own prompt adjustments, and meets a bar the user accepted. A lower bar during outages is fine if written down.
- It accepts the same tool definitions, output schema, context length and sampling parameters.
- It meets the same residency and retention rules.
- It does not share the primary's failure: one provider, region, account or gateway behind both means one outage takes both.

Log per request: model and provider that served it, attempt number, and reason for the switch. Alert on the fallback rate, or a permanent fallback goes unnoticed.

## 6. Inject the faults

Use a stub server that speaks the provider's API, reached through the real client and gateway configuration. Mocking the client skips the retries you want to count.

| Inject | Expect |
|---|---|
| 429 with a retry header | Waits as told, then succeeds or falls back |
| 429 with the spend-cap code | No retry loop; alert raised |
| 529 or 503 on every call | Fallback within the attempt cap |
| No response | Timeout fires; total time stays within budget |
| 200, some output, then an error event or dropped connection | The section 3 behaviour, and no repeated side effect |
| 400 | Fails at once, no fallback |
| Primary and fallback both down | The outage experience the user agreed |

Check that a gateway's test switch works in your version. Some proxies ignore theirs, so a test that relies on it proves nothing; see the LiteLLM row in [current-facts.md](current-facts.md).

Keep these as automated tests. With the user's agreement, also send a small share of real traffic to the fallback now and then, so it is known to work before an outage.

## Sources

The section 1 table and the attempt and stream rules are this pack's synthesis (judgement).

- https://platform.claude.com/docs/en/api/errors
- https://openrouter.ai/docs/guides/routing/provider-selection
- https://docs.litellm.ai/docs/routing
- https://docs.litellm.ai/docs/proxy/reliability
- https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues

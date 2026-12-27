# Telemetry

Open this before adding or changing instrumentation, or when token figures disagree with the bill.

## Trace shape

One user task is one trace. Nest model calls, tool calls, retrieval and sub-agents under the agent span, with every retry as its own span. Check for overlapping instrumentations (SDK, framework and gateway), which record the same call twice.

| Where | Record |
|---|---|
| Trace | Release IDs, experiment flags, pseudonymous user or tenant ID, session ID and age, resumed or compacted, outcome, feedback |
| Model call | Requested and served model, provider and region, effort, token counts by type, stop reason, time to first token, attempt number, error code |
| Tool call | Tool name and schema version, status, duration, result size |
| Retrieval | Index version, document IDs, scores |

Log the served model and provider, not only the requested one: gateways and fallbacks can change both. Record a truncated or refused stop reason as an outcome, because the HTTP status is still a success.

## Names

OpenTelemetry's GenAI conventions are still in development and have already broken metric and attribute names. So:

1. Pin the version and record it with the telemetry.
2. Keep every `gen_ai.*` name in one adapter.
3. Before an upgrade, search dashboards, alerts and cost queries for old names. Map or query both during the change.
4. Afterwards, confirm that each panel and alert still receives data. A renamed metric looks like a healthy zero.

Current names are in [current-facts.md](current-facts.md).

## Content privacy

Prompts, outputs, tool arguments, tool results, retrieved text and error messages can all carry personal data or secrets.

- Leave content capture off in production. Check each library's own default, since a vendor SDK may differ from the convention.
- If content is needed, get the user's agreement, redact it before it leaves the process, store it separately with access control and a retention limit, and put a `*_ref` attribute on the span.
- An upload hook that follows the convention runs even for unsampled traces, so sampling does not limit what is stored.
- Test with a planted marker in each place content can appear: prompt, tool argument, tool result, and an exception. Search the exported data for all four.
- Include the content store in deletion requests.

## Token accounting

Three ways to get the number wrong:

1. **Double counting.** An agent span may repeat its model calls' usage. For a single trace, filter by operation name and count model-call spans only.
2. **Sampling.** Use unsampled usage counters for totals. Traces explain one request; per-operation histograms give percentiles.
3. **Mixed definitions.** Some providers report input tokens without cached tokens, others with them. OpenTelemetry's input count includes them. Normalise in the adapter:

```
input_total = uncached + cache_read + cache_write
output_total = provider's output count, reasoning included
```

Cache and reasoning counts are subsets of these totals, so never add them on top. Price each type at its own rate, and include failed and retried calls. Reconcile with the provider's usage export by model and API key; a gap often means a call site nobody instrumented.

## Sampling

Keep every trace while volume allows. When it does not, tail-sample: keep errors, slow or costly runs, negative feedback and new releases, **plus a random baseline**. Estimate quality from the random part only, since the rest is biased towards failures. Head sampling decides before the outcome is known, so it cannot promise to keep errors.

## Alerts

For availability and latency, use multiwindow burn-rate alerts. Google SRE's starting points for a 99.9% objective:

| Response | Burn rate | Long and short window |
|---|---|---|
| Page | 14.4x | 1 h and 5 min |
| Page | 6x | 6 h and 30 min |
| Ticket | 1x | 3 days and 6 h |

At 10 requests an hour, a single failure is a 100x burn and pages at once (the workbook prints 1,000x, which looks like an error). For quiet features, use longer windows, combine related services, or agree a lower objective.

No independently validated threshold for quality drift was found. Set one from your own week-to-week variation, and label it a judgement.

## Sources

The span table, marker test and random-baseline rule are this pack's synthesis (judgement).

- https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md
- https://github.com/open-telemetry/semantic-conventions-genai/releases
- https://opentelemetry.io/docs/concepts/sampling/
- https://sre.google/workbook/alerting-on-slos/
- https://openrouter.ai/docs/guides/routing/provider-selection

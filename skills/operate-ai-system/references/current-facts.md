# Current facts

Open the source live before a decision depends on a row.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| OTel GenAI status | Own repository; v0.1.0 (2026-11-21) is the only release; status Development | https://github.com/open-telemetry/semantic-conventions-genai/releases | 2026-12-27 | 2027-02-28 |
| OTel usage counters, for totals | `gen_ai.client.inference.usage.` + `input_tokens`, `output_tokens`, `cache_read.input_tokens`, `cache_write.input_tokens`, `reasoning.output_tokens`. Input includes cached; output includes reasoning | https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/client-inference.md | 2026-12-27 | 2027-02-28 |
| OTel v0.1.0 renames | `gen_ai.client.token.usage` became `gen_ai.client.inference.operation.input_tokens` and `.output_tokens` (histograms); inference `gen_ai.client.operation.duration` became `gen_ai.client.inference.duration`; `cache_creation` became `cache_write` | https://github.com/open-telemetry/semantic-conventions-genai/releases | 2026-12-27 | 2027-02-28 |
| OTel content capture | `OTEL_INSTRUMENTATION_GENAI_CAPTURE_CONTENT`, default `NO_CONTENT`; references use `gen_ai.input.messages_ref` and similar | https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md | 2026-12-27 | 2027-02-28 |
| Claude usage fields | `input_tokens` excludes cached. Total = `cache_read_input_tokens` + `cache_creation_input_tokens` + `input_tokens` | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | 2026-12-27 | 2027-03-31 |
| Claude cache price, times base input | Write 1.25 (5 min) or 2 (1 h); read 0.1, or 0.05 to 0.025 on some newer models | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | 2026-12-27 | 2027-03-31 |
| Claude cache limits | Minimum 512 to 4,096 tokens by model; 4 breakpoints; 20-position lookback, so add a breakpoint when a turn adds 20 or more blocks | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | 2026-12-27 | 2027-03-31 |
| OpenAI usage fields | `input_tokens` includes cache reads and writes; cached tokens still count toward TPM | https://developers.openai.com/api/docs/guides/prompt-caching | 2026-12-27 | 2027-03-31 |
| OpenAI cache price, times base input | GPT-5.6 and later: write 1.25 (30 min) or 2.5 (12 h); read 0.1, or 0.05 on some; minimum 1,024 tokens. Earlier models: no write charge | https://developers.openai.com/api/docs/guides/prompt-caching | 2026-12-27 | 2027-03-31 |
| Claude Message Batches | 50% off; most finish within 1 h; unfinished requests expire at 24 h, unbilled; may slightly exceed a workspace spend limit | https://platform.claude.com/docs/en/build-with-claude/batch-processing | 2026-12-27 | 2027-03-31 |
| Claude spend limits | Tier cap: 429 without `retry-after`, `error_code` `enforced_spend_limit_reached` on the Messages API. A limit you set: 400 (Claude Code workspace limits can return 429) | https://platform.claude.com/docs/en/api/errors | 2026-12-27 | 2027-03-31 |
| Claude SDK retries | 3 attempts in all by default; follows `x-should-retry` and `retry-after`; does not retry errors inside a stream | https://platform.claude.com/docs/en/api/errors | 2026-12-27 | 2027-03-31 |
| OpenRouter defaults | Any quantization; unsupported parameters may be ignored; `order` still allows other providers unless `allow_fallbacks` is false | https://openrouter.ai/docs/guides/routing/provider-selection | 2026-12-27 | 2027-03-31 |

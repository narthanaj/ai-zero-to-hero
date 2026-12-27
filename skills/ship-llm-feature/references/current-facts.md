# Current facts

These age quickly. Open the source and confirm before a decision depends on a row. Search the codebase for the stale names and retired models below. No model is recommended here: take the ID from the provider's live model page.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| AI SDK 7 basics | Node 22+, ESM only. Codemod: `npx @ai-sdk/codemod v7`; review its diff | https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0 | 2026-12-27 | 2027-03-26 |
| AI SDK 7 stale names | `experimental_output` removed, use `output`. Renamed: `stepCountIs` to `isStepCount`. Deprecated but working: `system` (now `instructions`), `onFinish` (`onEnd`), `fullStream` (`stream`) | https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0 | 2026-12-27 | 2027-03-26 |
| AI SDK 7 structured output | `generateText` with `Output.object`; counts as a step, and the default is one step | https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0 | 2026-12-26 | 2027-03-26 |
| AI SDK 7 test doubles | `MockLanguageModelV4` from `ai/test`; `simulateReadableStream` from `ai` | https://ai-sdk.dev/docs/ai-sdk-core/testing | 2026-12-27 | 2027-03-26 |
| Anthropic API version 2026-10-21 | `temperature`, `top_p`, `top_k` removed; sending one returns 400 on every model | https://platform.claude.com/docs/en/api/versioning | 2026-12-27 | 2027-03-26 |
| Anthropic structured output | Parameter is `output_config.format`. Parse only at `end_turn`; run strict tools only at `tool_use` | https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting | 2026-12-27 | 2027-03-26 |
| Anthropic TypeScript SDK defaults | 2 retries; 10 min timeout per attempt; 5 min stream idle timeout. Non-streaming above 21,333 `max_tokens` throws, but setting any timeout removes that guard | https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript | 2026-12-26 | 2027-03-26 |
| Anthropic 429s that are not a plain wait | `enforced_spend_limit_reached`: no `retry-after`, do not retry. `ramp_limit_exceeded`: ramp gradually | https://platform.claude.com/docs/en/api/rate-limits | 2026-12-26 | 2027-03-26 |
| Claude prompt caching | Minimum 512 to 4,096 tokens by model; 4 breakpoints; 20-position lookback; 5 min lifetime (write 1.25x input price) or 1 h (2x) | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | 2026-12-27 | 2027-03-26 |
| Claude image limits | Standard tier 1,568 px and 1,568 tokens; high-resolution tier 2,576 px and 4,784 tokens. Exceeding either resizes the image, unless `transformations.oversized_image` is `error` | https://platform.claude.com/docs/en/build-with-claude/vision-coordinates | 2026-12-26 | 2027-03-26 |
| OpenAI APIs shut down | Assistants API 2026-08-26 (use Responses and Conversations); reusable prompts and Evals 2026-11-30 | https://developers.openai.com/api/docs/deprecations | 2026-12-27 | 2027-03-26 |
| OpenAI models shut down | `gpt-4`, `gpt-4-turbo`, `gpt-3.5-turbo`, `o1`, `o3-mini`, `o4-mini` 2026-10-23; `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `o3` 2026-12-11 | https://developers.openai.com/api/docs/deprecations | 2026-12-27 | 2027-03-26 |
| OpenAI models shutting down next | `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini` 2027-01-14; `whisper-1`, `gpt-4o-transcribe` 2027-02-26 | https://developers.openai.com/api/docs/deprecations | 2026-12-27 | 2027-01-14 |
| OpenAI strict schema limits | 10 nesting levels; 1,000 enum values per schema; 5,000 properties for the root and for each definition | https://developers.openai.com/api/docs/guides/structured-outputs | 2026-12-26 | 2027-03-26 |
| OpenAI prompt caching, GPT-5.6 and later | Minimum 1,024 tokens; 30 min default lifetime (write 1.25x) or 12 h (2.5x) | https://developers.openai.com/api/docs/guides/prompt-caching | 2026-12-26 | 2027-03-26 |
| OpenAI stored responses | Kept 30 days by default; Conversations items exempt; earlier tokens in a chain are still billed as input | https://developers.openai.com/api/docs/guides/conversation-state | 2026-12-26 | 2027-03-26 |
| OpenAI Realtime session length | 60 minutes at most | https://developers.openai.com/api/docs/guides/realtime-conversations | 2026-12-26 | 2027-03-26 |
| Gemini Interactions API | Documented route for structured output. Stores by default: 55 days paid, 1 day free. Resend tools, `system_instruction` and `generation_config` each turn | https://aistudio.google.com/docs/interactions-overview | 2026-12-26 | 2027-03-26 |
| Gemini sampling parameters | Deprecated on 3.5 Flash and Flash-Lite, 3.6 to 3.8 Flash and Gemini 4: ignored or rejected. Omit them | https://aistudio.google.com/docs/prompting-strategies | 2026-12-26 | 2027-03-26 |
| Vercel function duration | 300 s default; maximum 300 s on Hobby, 800 s on Pro and Enterprise (1,800 s in beta); streaming counts | https://vercel.com/docs/functions/configuring-functions/duration | 2026-12-27 | 2027-03-26 |
| EU output marking (AI Act Article 50) | Applies since 2026-08-02; transition for older systems ended 2026-12-02, per a legal commentary | https://lawandtechnology.eu/en/transparency-ai-generated-content-article-50-guidelines-ai-act-en/ | 2026-12-26 | 2027-03-26 |

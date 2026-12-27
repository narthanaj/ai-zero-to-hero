# Current facts

These age quickly. Open the source before a decision or code depends on a row. If you cannot reach it, say the value is unconfirmed.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| Claude cache order | Tools, system, messages; a change invalidates its level and everything after | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | 2026-12-27 | 2027-03-27 |
| Claude cache minimum | 512 to 4,096 tokens depending on model (512 on Opus 5.6, Sonnet 5.6, Haiku 5.5); below it nothing is cached and no error is returned | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | 2026-12-27 | 2027-03-27 |
| Claude cache limits | 4 breakpoints; lookback of 20 block positions; an entry is usable only after the first response starts | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | 2026-12-27 | 2027-03-27 |
| Claude total input | `cache_read_input_tokens + cache_creation_input_tokens + input_tokens` | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | 2026-12-27 | 2027-03-27 |
| Claude compaction | On-demand is recommended where available: beta header `compact-2026-09-04`, top-level `compaction` parameter; it can keep recent turns word for word; a custom prompt replaces the default | https://platform.claude.com/docs/en/build-with-claude/compaction | 2026-12-27 | 2027-03-27 |
| Claude tool-result clearing | `clear_tool_uses_20250919`, beta header `context-management-2025-06-27`; default trigger 100,000 input tokens, keeps 3 tool uses; set `clear_at_least` so each cache invalidation pays off; protect tools with `exclude_tools` | https://platform.claude.com/docs/en/build-with-claude/context-editing | 2026-12-27 | 2027-03-27 |
| Claude memory warning before clearing | Not sent on Opus 5.6 or Sonnet 5.6; instruct the agent to save, and test it | https://platform.claude.com/docs/en/build-with-claude/context-editing | 2026-12-27 | 2027-03-27 |
| OpenAI cache minimum | 1,024 visible input tokens on GPT-5.6 and later | https://developers.openai.com/api/docs/guides/prompt-caching | 2026-12-27 | 2027-03-27 |
| OpenAI cache breaks | Can follow changed tools or tool order, output format, effort or verbosity (some have documented workarounds), or rewritten history | https://developers.openai.com/api/docs/guides/prompt-caching | 2026-12-27 | 2027-03-27 |
| OpenAI top-level instructions | On GPT-6.2 and later, always billed uncached; put reusable ones in a `developer` message at the start of input | https://developers.openai.com/api/docs/guides/prompt-caching | 2026-12-27 | 2027-03-27 |

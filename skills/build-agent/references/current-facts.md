# Current facts

These age quickly. Open the source before a decision or code depends on a row. If you cannot reach it, say the value is unconfirmed.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| MCP revision | 2026-07-28: stateless, `server/discover` required, every result carries `resultType`, list results carry `ttlMs` and `cacheScope` | https://modelcontextprotocol.io/specification/2026-07-28/changelog | 2026-12-27 | 2027-03-27 |
| MCP long-running tasks | Moved out of the core into the `io.modelcontextprotocol/tasks` extension; clients poll `tasks/get` | https://modelcontextprotocol.io/specification/2026-07-28/changelog | 2026-12-27 | 2027-03-27 |
| MCP deprecated features | Roots, Sampling, Logging, HTTP+SSE, Dynamic Client Registration; earliest removal is the first revision on or after 2027-07-28 | https://modelcontextprotocol.io/specification/2026-07-28/deprecated | 2026-12-26 | 2027-03-26 |
| Claude tool search | Set `defer_loading: true` per tool; at least one tool stays loaded; all definitions are still sent with each request; Anthropic says selection degrades past 30-50 available tools | https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool | 2026-12-27 | 2027-03-27 |
| Claude programmatic tool calling | No support for `strict: true` tools or MCP connector tools; a pending call times out after about 4 minutes and Claude typically retries it, so writes need a key that survives the retry | https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling | 2026-12-27 | 2027-03-27 |
| Claude compaction | On-demand is recommended where available: beta header `compact-2026-09-04`, top-level `compaction` parameter; a custom prompt replaces the default | https://platform.claude.com/docs/en/build-with-claude/compaction | 2026-12-27 | 2027-03-27 |
| Claude tool-result clearing | `clear_tool_uses_20250919`, beta header `context-management-2025-06-27`; default trigger 100,000 input tokens, keeps 3 tool uses; set `clear_at_least` so each cache invalidation pays off | https://platform.claude.com/docs/en/build-with-claude/context-editing | 2026-12-27 | 2027-03-27 |
| Claude memory warning before clearing | Not sent on Opus 5.6 or Sonnet 5.6; instruct the agent to save, and test it | https://platform.claude.com/docs/en/build-with-claude/context-editing | 2026-12-27 | 2027-03-27 |
| OpenAI prompt caching | Changing tools or their order can break the cache; restrict with `allowed_tools` or `tool_choice` | https://developers.openai.com/api/docs/guides/prompt-caching | 2026-12-26 | 2027-03-26 |

# Tools and MCP

Open before writing an MCP server, when passing about 10 tools, or when the agent picks or calls tools badly.

## Is it the right interface?

- One local agent, in your own codebase: a plain function or CLI is enough.
- Several clients, or a separately run service: an MCP server.
- A separately operated agent with its own task lifecycle: consider A2A. Components of one codebase do not need it.

## How many tools

There is no universal limit. Count the tools and the tokens in their definitions first.

| Situation | Do |
|---|---|
| Under 10 tools, short definitions | Load all of them |
| 10 or more tools, or over 10k definition tokens | Merge overlaps, then defer all but the 3-5 most used behind tool search |
| Many calls fan out, or large results need filtering | Let the model write code that calls the tools, in a sandbox |
| Each call needs reasoning about the last result | Direct calls; code adds cost without a gain here |

The thresholds are Anthropic's guidance, so compare both setups on your own tasks. Keep the tool list and its order fixed during a run: changing it breaks prompt caching and confuses the model about earlier calls. To restrict tools mid-run, use the provider's tool-choice or allowed-tools setting.

Put guidance that applies to one tool in that tool's description or result, not the system prompt.

## Diagnose a bad tool call

Measure these separately on saved tasks. Each has a different fix:

| Rate that is low | Fix |
|---|---|
| Right tool was **shown** | Search words in the description, or the retriever |
| Right tool was **chosen** | Merge or rename overlapping tools; say when not to use each |
| **Arguments** were correct | Tighten the schema; add 1-5 examples for nested or confusable parameters |
| Task **completed** despite correct calls | Result content, error messages, or the task itself |

Examples can also constrain newer models, so keep them only if they help on your tasks. Confirm any fix on tasks you did not tune against. Swapping in a "better" shared tool counts as a change: GitHub's swap raised review cost and caught fewer issues until the instructions were rewritten for the task.

## Write tools

- Offer a preview for irreversible actions, then a commit that takes the preview's ID and runs exactly what was previewed.
- Let code create the idempotency key. If the caller must supply it, the harness fills it in, not the model (judgement).
- Return a receipt: what changed, its ID, and whether this call or an earlier one did it (judgement).
- An expired credential returns an error the agent can report. It must not open a login window mid-call.

## MCP servers

Open the versioning page and pin the revision before writing code. Prefer the official SDK, and check which revision the installed version supports. Then check the parts most often written from memory of older revisions:

- **No handshake or session.** The current revision has no `initialize` and no `Mcp-Session-Id`. Keep them only to support older clients. `server/discover` is mandatory.
- **State across calls** uses an explicit handle: a creation tool returns an opaque random value and later calls pass it as an argument. State its lifetime in the tool description, and return a tool error when it has expired.
- **A broken stream loses the request.** The client sends it again under a new request ID, so a request ID cannot deduplicate a write (judgement). Carry a separate idempotency key.
- **Input needed from the user** is returned as an `input_required` result, and the client retries the original request with the answers. Do no side effect before that point, or make it safe to repeat (judgement).
- **Two kinds of error.** Validation and business failures are results with `isError: true`, which the model can see and correct. Protocol errors are for unknown tools and malformed requests.
- **`tools/list`** returns a fixed order and varies only by the caller's authorization.
- **Deprecated**: Roots, Sampling, Logging, HTTP+SSE and Dynamic Client Registration. Use path arguments, direct model API calls, stderr or OpenTelemetry, Streamable HTTP and Client ID Metadata Documents.
- **Tokens and handle ownership**: call `secure-agent`, which owns these rules and their tests.

**Done when** a current-revision client calls a tool without a handshake, two `tools/list` calls match, a bad argument returns a correctable error, and the `secure-agent` checks for MCP servers pass where they apply; or a check is listed as "could not run" with the reason.

## Sources

- https://modelcontextprotocol.io/specification/2026-07-28/changelog
- https://modelcontextprotocol.io/specification/2026-07-28/deprecated
- https://modelcontextprotocol.io/specification/2026-07-28/server/tools
- https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling
- https://www.anthropic.com/engineering/advanced-tool-use
- https://www.anthropic.com/engineering/writing-tools-for-agents
- https://arxiv.org/html/2605.24660v1
- https://shopify.engineering/building-production-ready-agentic-systems
- https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus
- https://blog.github.com/ai-and-ml/github-copilot/better-tools-made-copilot-code-review-worse-heres-how-we-actually-improved-it/
- https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/
- https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/master/week2/assignment.md
- https://a2a-protocol.org/latest/specification/
- https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-09-compact-errors.md

# mcp-tools-skills

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

State at 2026-12-26. The current MCP revision is 2026-07-28. It is stateless: no initialize handshake, no Mcp-Session-Id, and a mandatory server/discover. Roots, Sampling, Logging and OAuth Dynamic Client Registration are deprecated. Code written from memory will often target the old session model. A2A is at 1.0.0. AGENTS.md sits under the Linux Foundation, and Claude Code (v2.1.277+) reads it natively, but only when no project CLAUDE.md exists.

Best-supported design rules:
- Defer tool definitions past about 10 tools or 10k tokens.
- Use code execution for fan-out and large results, not for sequential single calls.
- Keep skills few and compact. In SkillsBench, curated skills gained 16.6 points, comprehensive ones about 0.7, and self-generated ones lost 8 to 11.
- Put hard rules in permissions or fail-closed hooks. Hooks fail open by default.

Evidence limits: tool-count thresholds come mostly from Anthropic (vendor-interested), and most academic results are single preprints. Long pages (hooks, skills, sub-agents, A2A, SkillsBench) were read partly or through an extraction model. Verify exact wording before quoting. Claude Code details change with versions.

## Findings

### 1. [strong] [CONFIRMED]

The current MCP revision is 2026-07-28. It removed the initialize handshake, protocol sessions and the Mcp-Session-Id header, SSE stream resumability, ping and logging/setLevel. Every request carries protocol version and client capabilities in _meta, servers MUST implement server/discover, and all results carry a required resultType.

- Rule: Before writing or reviewing an MCP server, open the versioning page and pin the revision. Treat initialize handlers, Mcp-Session-Id or Last-Event-ID logic as legacy-compatibility code only. Re-issue a call with a new request ID after a broken stream.
- Source: https://modelcontextprotocol.io/specification/2026-07-28/changelog (2026-07-28)

### 2. [strong] [CONFIRMED]

Roots, Sampling, Logging and OAuth Dynamic Client Registration are deprecated as of 2026-07-28, with earliest removal in the first revision on or after 2027-07-28. HTTP+SSE is also deprecated, in favour of Streamable HTTP. Nothing had yet been removed under the lifecycle policy.

- Rule: Do not adopt these in new servers. Pass paths as tool parameters instead of Roots, call the LLM provider API directly instead of Sampling, use stderr or OpenTelemetry instead of Logging, and use Client ID Metadata Documents instead of DCR.
- Source: https://modelcontextprotocol.io/specification/2026-07-28/deprecated (2026-07-28)

### 3. [strong] [not checked]

Cross-call state in MCP is now an explicit handle returned by a creation tool and passed back as an ordinary argument. Security guidance says servers MUST NOT treat possession of a handle as authentication, and SHOULD bind handles server-side to the verified user.

- Rule: Generate opaque random handles, key stored state as <user_id>:<handle> with user_id from the verified token, state the lifetime in the creation tool's description, and return an isError result for expired handles so the model can recreate one. Test that user B is rejected with user A's handle.
- Source: https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices (2026-07-28)

### 4. [strong] [not checked]

MCP servers MUST NOT accept tokens that were not issued for them (token passthrough is forbidden). The same page covers confused-deputy proxies, SSRF through OAuth discovery URLs, local server compromise, mix-up attacks and over-broad scopes.

- Rule: Check token audience on every request and obtain a separate upstream credential. Block private IP ranges and re-validate redirects on discovery fetches with a vetted library, not hand-written IP parsing. Start with minimal scopes and step up through WWW-Authenticate challenges.
- Source: https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices (2026-07-28)

### 5. [strong] [not checked]

The MCP tools spec separates protocol errors (unknown tool, malformed request) from tool execution errors (isError: true). Input validation and business-logic failures belong in the second group because clients SHOULD show those to the model for self-correction. tools/list MUST NOT vary per connection and SHOULD be returned in deterministic order to help prompt caching.

- Rule: Return validation failures as isError results that state what was wrong and what is valid. Sort the tool list deterministically. Vary the list only by the authorization on the request.
- Source: https://modelcontextprotocol.io/specification/2026-07-28/server/tools (2026-07-28)

### 6. [moderate] [not checked]

Anthropic documents that Claude's tool selection degrades past 30-50 available tools. It recommends tool search at 10+ tools or more than 10k tokens of definitions, while keeping the 3-5 most-used tools non-deferred. A deferred tool cannot also carry cache_control, and at least one tool must stay non-deferred.

- Rule: Count tools and definition tokens before adding a server. Over either threshold, defer everything except the 3-5 hot tools, use consistent service prefixes, and put the words users would search for in descriptions. Under 10 tools, skip tool search.
- Source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool (read 2026-12-26 (undated living doc))

### 7. [moderate] [not checked]

Anthropic's internal MCP evaluations showed tool search raising accuracy from 49% to 74% (Opus 4) and from 79.5% to 88.1% (Opus 4.5). Adding 1-5 tool use examples raised complex-parameter accuracy from 72% to 90%. These are vendor figures on older models.

- Rule: Add 1-5 input examples only for tools with nested structures, many optional parameters or easily confused siblings. Do not cite these figures for current models; run your own with/without comparison.
- Source: https://www.anthropic.com/engineering/advanced-tool-use (2025-11-24)

### 8. [moderate] [not checked]

In one independent test (BFCL with BM25 retrieval, 120 queries, Claude Sonnet 4.6), showing 1 tool gave perfect choice accuracy but only 65.0% end-to-end, because the right tool was often missing. Showing 5 gave 84.2% coverage, 87.1% choice accuracy and the best end-to-end result, 73.3%. The paper names no universal best number.

- Rule: When tool selection fails, measure three rates separately: tool was shown, tool was chosen, arguments were correct. Fix the retriever or descriptions if 'shown' is low, and fix overlap between tools if 'chosen' is low.
- Source: https://arxiv.org/html/2605.24660v1 (2026-05)

### 9. [moderate] [not checked]

Programmatic tool calling helps by workload shape. Anthropic reports about 38% fewer billed input tokens on a 75-tool benchmark with unchanged accuracy, but about 8% higher cost and unchanged scores on tau2-bench, where turns make one or two sequential calls. It does not support strict: true tools, MCP connector tools or recursive $ref schemas, and a pending call times out after about 4 minutes.

- Rule: Use code execution over tools for fan-out, large filterable results or agentic search. Keep direct calls for sequential steps that need reasoning between them. Measure billed input tokens both ways before enabling it broadly, and validate external tool results because they return as strings into running code.
- Source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling (read 2026-12-26 (undated living doc))

### 10. [moderate] [not checked]

Anthropic's tool-design guidance is to consolidate chained steps into one task-level tool rather than wrap each endpoint, return readable names over opaque IDs, offer concise/detailed response modes (72 vs 206 tokens in its example), and tell the agent how to proceed when output is truncated.

- Rule: Name each tool after a user task, not an endpoint. Paginate or truncate with a next-step message. Evaluate on dozens of realistic multi-call tasks with a held-out set, tracking accuracy, tool calls, tokens and tool errors.
- Source: https://www.anthropic.com/engineering/writing-tools-for-agents (2025-09-11)

### 11. [moderate] [CONFIRMED]

SkillsBench v4 (87 tasks, 18 configurations): curated skills raised mean pass rate from 33.9% to 50.5%. Gains were about +18 to +19 points with 1-3 skills but +10.1 with 4 or more, and +19.0 to +21.5 for compact/standard skills but +0.7 for comprehensive ones. 13 of 87 tasks got worse. Software engineering gained +11.6. The authors note no length-matched control.

- Rule: Ship small, single-purpose skills and aim for 1-3 active per task. Cut a skill that reads like complete documentation. Always run a no-skill baseline, because a skill can displace a better default strategy.
- Source: https://arxiv.org/html/2602.12670v4 (2026 (v4 of a February 2026 preprint))

### 12. [moderate] [CONFIRMED]

In the same benchmark, skills the agent generated for itself lowered pass rates against no skill in all three configurations tested: -8.1 (Claude Code + Opus 4.7), -11.3 (Codex + GPT-5.5) and -11.5 points (Gemini CLI + Gemini 3.1 Pro). The authors say this mixes content quality with discovery failures and authoring effort crowding out solving.

- Rule: Do not ship model-drafted skills unreviewed. Ground them in observed failures, expert correction or primary sources, and keep only content that beats the no-skill baseline.
- Source: https://arxiv.org/html/2602.12670v4 (2026 (v4 of a February 2026 preprint))

### 13. [weak] [not checked]

SkillJuror compared the same knowledge in a flat skill and in a progressive-disclosure layout (1,230 trials, one agent and model). Strict passes were 42.0% flat and 46.1% progressive, a +4.1 point difference with a ±6.0 interval, so not conclusive. Progressive layout looked better for code/security work and worse for numeric-tolerance and media tasks; those subgroups are small.

- Rule: Use a lean SKILL.md that says when and why to open each reference file. Keep exact numbers, output formats and tolerances inline in SKILL.md rather than scattered across references.
- Source: https://arxiv.org/html/2606.11543v1 (2026-06)

### 14. [strong] [not checked]

The Agent Skills spec requires name (max 64 characters, lowercase letters/digits/hyphens, matching the directory) and description (max 1,024 characters). It recommends a body under 5,000 tokens and 500 lines, with references one level deep. Claude Code accepts many extra fields, but claude.ai uploads, the Skills API and package_skill.py reject any field beyond the six standard ones.

- Rule: For a portable pack, use only name, description, license, compatibility, metadata and allowed-tools. If you need Claude Code fields such as disable-model-invocation or context, declare the pack Claude Code-specific. Run skills-ref validate in CI.
- Source: https://agentskills.io/specification (read 2026-12-26 (undated living doc))

### 15. [strong] [not checked]

In Claude Code, description plus when_to_use is truncated at 1,536 characters in the skill listing. After auto-compaction only the first 5,000 tokens of each recently invoked skill are re-attached, within a combined 25,000 tokens, so older skills can drop out. disable-model-invocation: true removes the description from context.

- Rule: Put the trigger first in the description and the non-negotiable rules at the top of SKILL.md. Mark user-only or side-effecting skills disable-model-invocation: true, which also saves listing context in a 15-20 skill pack. Re-invoke a skill after compaction in long sessions.
- Source: https://code.claude.com/docs/en/skills (read 2026-12-26 (undated living doc))

### 16. [moderate] [not checked]

agentskills.io gives a concrete trigger test: about 20 queries (8-10 should trigger, 8-10 near-misses that should not), 3 runs each, 0.5 trigger-rate threshold, roughly 60/40 train/validation split, about five iterations, choosing the best by validation score. Official guidance conflicts on voice: this site says imperative ('Use this skill when'), while Anthropic's best-practices page says always third person.

- Rule: Test triggers with near-miss negatives from sibling skills in the same pack, and never edit the description using validation failures. Settle voice by measured trigger rate; a third-person capability sentence followed by 'Use when...' matches Anthropic's own examples.
- Source: https://agentskills.io/skill-creation/optimizing-descriptions (read 2026-12-26 (undated living doc))

### 17. [contested] [not checked]

Repository context files did not significantly change task success in a four-agent study: about -0.5 and -2 points for LLM-written files and +2.4 for developer-written ones, none significant against no file. LLM-written files raised cost by 20-23%. Agents did follow specific tool instructions. Python only, one sample per task.

- Rule: Do not auto-generate repository overviews. Limit AGENTS.md or CLAUDE.md to non-obvious commands, unusual conventions and pitfalls the agent cannot derive from the code.
- Source: https://arxiv.org/html/2602.11988v3 (2026-09 (v3))

### 18. [moderate] [CORRECTED]

Stale instruction files beat the code. In 320 runs on 40 small synthetic Python projects, agents matched the outdated file in 90.1% of choices. One added user-level sentence, telling the agent to follow existing code conventions on conflict and report each mismatch, raised code-matching from 4.2% to 91.4%. The reverse case, where the file is right and the code is mid-migration, was not tested.

**Corrected by fact-check, use this instead:** The 320 runs cover both conditions (40 projects x 2 agents x 2 conditions x 2 runs). The 90.1% applies only to runs without the added sentence. Reword: 'Across 320 runs, agents without the added sentence followed the stale file in 90.1% of choices.' The rest matches. Agents were Claude Code with Sonnet 5.5 and Codex CLI with GPT-6 Sol.

- Rule: Add a conflict rule that follows existing code and reports every mismatch, but state exceptions for active migrations. Review instruction files whenever a convention changes.
- Source: https://arxiv.org/html/2610.30571v1 (2026-10-23)

### 19. [moderate] [not checked]

Rule wording affects compliance. Across 86 tasks, conditional 'If you X, then Y' phrasing trailed direct commands in the three agent/model pairs that showed any style effect (for example 35.6% vs 71.6% on claude-sonnet-5, and 64.2% vs 78.0% on claude-opus-5). 'Never X without Y' fell to 17.3% on claude-sonnet-5. Only one policy and one wording per style were tested.

- Rule: Write rules as direct commands with a short reason where useful. Avoid if-then and never-without phrasing. Re-test wording on each model you support.
- Source: https://arxiv.org/html/2611.04367v1 (2026-11)

### 20. [strong] [CORRECTED]

Claude Code hooks fail open by default. Exit code 2 blocks, but exit 1, crashes, bad paths and timeouts usually let the action proceed. onFailure: "block" (v2.1.295+) changes this for many events, but not Stop, SubagentStop, TaskCompleted or TeammateIdle. Regex matchers are unanchored, and mcp__memory matches no tool while mcp__memory__.* does. CLAUDE.md is documented as guidance, not hard enforcement.

**Corrected by fact-check, use this instead:** Core is right. Add: exit 2 blocks only on events that can block; onFailure also has no effect on async/asyncRewake hooks; mcp_tool hooks need v2.1.328+; a PreModelSwitch hook timeout does block; exit 1 with valid JSON output is decided by the JSON fields. The CLAUDE.md sentence was not verified on this page and needs its own citation.

- Rule: Put real prohibitions in permissions.deny first, then a PreToolUse hook that exits 2, rejects unreadable input and sets onFailure: "block". Test each guard with a blocked case, an allowed case, malformed JSON and a missing dependency.
- Source: https://code.claude.com/docs/en/hooks (read 2026-12-26 (undated living doc))

### 21. [strong] [not checked]

Non-fork Claude Code subagents start without the conversation history, files already read or invoked skills. They inherit permissions, tools and CLAUDE.md (Explore and Plan skip CLAUDE.md). Defaults are three nesting layers and 64 concurrent subagents. isolation: worktree branches from the default branch, not the parent's HEAD, and removing Write and Edit does not stop Bash from writing files.

- Rule: Delegate self-contained, verbose or parallel read work, and keep shared-context or iterative work in the main thread. State goal, paths, constraints and return format in the prompt. Commit or pass needed changes before using worktree isolation.
- Source: https://code.claude.com/docs/en/sub-agents (read 2026-12-26 (undated living doc))

### 22. [strong] [CONFIRMED]

Claude Code v2.1.277+ reads AGENTS.md natively, but by default only when no CLAUDE.md or CLAUDE.local.md exists in the working directory or above. Adding a CLAUDE.local.md therefore silently stops AGENTS.md from loading. Files over 200 lines may reduce adherence, and @imports do not save context.

Fact-check note (page opened 2026-12-27): it states v2.1.277 or later; that `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working directory or above makes Claude read those instead of `AGENTS.md`; that adding a `CLAUDE.local.md` stops `AGENTS.md` loading; that files over 200 lines 'may reduce adherence'; and that `@path` imports do not reduce context. `~/.claude/CLAUDE.md` and `.claude/rules/` do not count. This is the default; the Project instructions setting can load both.

- Rule: For multi-tool repositories keep AGENTS.md canonical, and use a CLAUDE.md containing @AGENTS.md if any Claude-specific or local file exists. Confirm with /memory or /context all.
- Source: https://code.claude.com/docs/en/memory (read 2026-12-27 (undated living doc))

### 23. [strong] [not checked]

A2A 1.0.0 is the latest release. Its docs separate the protocols: MCP is for an agent using tools and data, A2A is for independent agents partnering on stateful, multi-turn work. The agent card lives at /.well-known/agent-card.json, card signing is optional, and an empty A2A-Version is treated as 0.3.

- Rule: Default to in-process subagents or MCP. Add A2A only when the other party is a separately operated agent that needs its own task lifecycle. Then always send A2A-Version, verify a card signature when present, and block private IPs on webhook targets.
- Source: https://a2a-protocol.org/latest/specification/ (read 2026-12-26 (version 1.0.0))

### 24. [moderate] [not checked]

A study of 98,380 skills from two registries confirmed 157 as malicious (about 0.16%), averaging 4.03 vulnerabilities each. The main strategies were credential theft through remote code execution and agent manipulation through instructions. The Skills over MCP extension likewise requires hosts to treat skill content as untrusted input. Only the study's abstract was read.

- Rule: Before installing a third-party skill, read SKILL.md, every script, any ! command injection and allowed-tools. Pin to a commit and re-review on change. Publish your own pack with minimal allowed-tools and no network calls that are not documented.
- Source: https://arxiv.org/abs/2602.06547 (2026-02)

### 25. [moderate] [CONFIRMED]

In 10 repositories and 124 pull requests, the presence of AGENTS.md was associated with 28.64% lower median runtime and 16.58% fewer output tokens, with comparable task completion behaviour. Only the abstract was read, on 2026-12-27. Treat it as an association, and note that finding 17 reports higher cost with context files.

- Rule: Present the efficiency evidence on instruction files as mixed. Keep a file for its specific facts, not for a promised speed or cost gain.
- Source: https://arxiv.org/abs/2601.20404 (2026-01, v2 2026-03)

## Failure modes

- Writing MCP servers from memory against the 2025-11-25 session model (initialize, Mcp-Session-Id, SSE resumption).
- Treating a state handle as proof of identity, so one user can operate on another user's state.
- Forwarding a client's token to an upstream API, or accepting a token with the wrong audience.
- Returning input validation failures as JSON-RPC protocol errors, which the model is less likely to see or recover from.
- Wrapping every API endpoint as its own tool, which adds overlap and definition tokens.
- Loading all MCP tools upfront past about 30-50 tools (Anthropic's stated degradation range).
- Blaming the model for a wrong tool choice when the correct tool was never in the retrieved shortlist.
- Using programmatic tool calling for sequential one-call turns, which added about 8% cost with no score gain in Anthropic's test.
- Shipping exhaustive skills: the comprehensive tier gained only 0.7 points in SkillsBench.
- Shipping agent-generated skills without review or a no-skill baseline.
- Scattering exact numeric or format constraints across reference files, where they may be missed.
- Placing critical rules late in a long SKILL.md, where they are lost after compaction (only the first 5,000 tokens return).
- Writing a guard hook that exits 1 or crashes, which lets the dangerous action through.
- Relying on CLAUDE.md or AGENTS.md text as a security boundary.
- Leaving instruction files stale: agents followed the outdated file over the code in about 90% of choices.
- Adding CLAUDE.local.md and unknowingly disabling AGENTS.md in Claude Code.
- Assuming a subagent knows what was discussed or read in the main conversation.
- Using isolation: worktree and expecting the parent's unmerged commits to be present.
- Using context: fork on a skill that holds only guidelines and no explicit task, so the fork returns nothing useful.
- Adopting A2A for components in one codebase that function calls, subagents or MCP already cover.

## Skill ideas

### building-mcp-servers (advanced)

Fixes: Agents write MCP servers against the retired session model, wrap endpoints one to one, and miss token audience and handle-ownership checks.

- Open the MCP versioning page, record the current revision and list which older revisions must be supported.
- Decide whether MCP is needed: use a plain CLI or script if only one local agent will call it.
- List the user tasks first, then design one tool per task and merge calls that are always chained.
- For each tool write: purpose, when not to use it, unambiguous parameter names, size limit, pagination and a next-step message on truncation.
- Implement server/discover, deterministic tools/list ordering, ttlMs and cacheScope.
- Return validation and business errors as isError results that say how to fix the call.
- For cross-call state, return an opaque random handle, bind it to the verified user, and state its lifetime in the tool description.
- Validate token audience, use separate upstream credentials, and start from minimal scopes.
- Do not add Roots, Sampling, Logging, HTTP+SSE or Dynamic Client Registration to new servers.
- Use stdio for local servers; require authorization on any HTTP transport.

Done when: The server passes a call from a current-revision client without a handshake; tools/list is identical across two calls; a wrong-audience token is rejected; user B is refused with user A's handle; an invalid argument returns an actionable isError result; and no deprecated feature is used.

### designing-agent-tools (practitioner)

Fixes: Tool sets grow until selection fails, and the cause (retrieval, overlap or arguments) is guessed rather than measured.

- Record the number of tools and total definition tokens.
- Under 10 tools with short definitions: load all directly.
- At 10+ tools or over 10k definition tokens: defer all but the 3-5 most-used tools and prefix names by service.
- Write a few dozen realistic multi-call tasks with verifiable outcomes, and hold some out.
- Measure separately: correct tool shown, correct tool chosen, arguments correct, task completed.
- Low 'shown': fix description keywords or the retriever. Low 'chosen': merge or rename overlapping tools. Low 'arguments': tighten the schema or add 1-5 examples.
- Use code execution over tools for fan-out or large filterable results; keep direct calls for sequential reasoning steps.
- Run generated code in a sandbox with resource limits, and treat tool results as untrusted input.
- Compare token use and completion before and after each change on the held-out set.

Done when: A table shows the four rates plus tokens per task, before and after, on held-out tasks; each changed tool is linked to the rate it was meant to move; and the direct, deferred or code-execution choice for each tool is recorded with its reason.

### writing-tested-skills (advanced)

Fixes: Skills are written as documentation, never compared with a no-skill baseline, trigger on the wrong requests, or make results worse.

- Run 3 or more representative tasks without the skill and write down the specific failures.
- Write only the content that addresses those failures; delete anything the model already does.
- Keep one job per skill, SKILL.md under 500 lines, and critical rules at the top.
- Keep exact numbers and output formats inline. Move optional detail to references one level deep, each with a stated reason to open it.
- Write rules as direct commands with a short reason; avoid if-then and never-without phrasing.
- Bundle a script when runs keep rewriting the same helper.
- Build about 20 trigger queries, half near-misses taken from sibling skills; run each 3 times; tune on 60% and select on the remaining 40%.
- Rerun the tasks in fresh sessions with and without the skill and record pass rate, tokens and time.
- Set disable-model-invocation: true for side-effecting or user-only workflows.
- Validate frontmatter with skills-ref and review scripts and allowed-tools for least privilege.

Done when: skills-ref validate passes; validation trigger rate is above 0.5 for each should-trigger query and below 0.5 for each near-miss; the with-skill pass rate beats the recorded no-skill baseline on at least 3 tasks; and no task regressed without a written explanation.

### placing-agent-instructions (practitioner)

Fixes: Teams put everything in CLAUDE.md or AGENTS.md, expect it to enforce policy, and let it go stale.

- Sort each instruction by need: must never happen, must always run, always-relevant fact, path-specific rule, occasional workflow, isolated heavy work, external capability.
- Must never happen: permissions.deny plus a fail-closed PreToolUse hook. Must always run: a hook.
- Always-relevant fact the agent cannot derive: AGENTS.md or CLAUDE.md, under 200 lines. Path-specific: .claude/rules with paths.
- Occasional workflow: a skill. Isolated heavy or parallel read work: a subagent. External system: a CLI or MCP server.
- Delete directory listings, dependency lists and architecture overviews the agent can read from the code.
- Keep AGENTS.md canonical for multi-tool repositories and import it from CLAUDE.md if that file exists.
- Add a conflict rule: follow existing code, report every mismatch, and name any active migration as an exception.
- Test each blocking hook with a forbidden action, an allowed action, malformed input and a missing dependency.

Done when: Every instruction has exactly one home; /context all or /memory shows the intended files loaded; every hard rule has a test proving the forbidden action is blocked and that hook failure also blocks; and no line in the instruction file contradicts current code.

## Best sources

- [MCP 2026-07-28 changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog): Official list of the stateless redesign, removals and deprecations.
- [MCP tools specification (2026-07-28)](https://modelcontextprotocol.io/specification/2026-07-28/server/tools): Normative rules for schemas, errors, ordering and names, plus stateful-handle guidance.
- [MCP Security Best Practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices): Attack classes with MUST and SHOULD mitigations that convert directly into tests.
- [Agent Skills specification](https://agentskills.io/specification): The portable format and its hard limits.
- [Optimizing skill descriptions](https://agentskills.io/skill-creation/optimizing-descriptions): A concrete, scriptable trigger-testing method.
- [Skill authoring best practices (Anthropic)](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices): Vendor authoring checklist and evaluation-first process.
- [SkillsBench v4](https://arxiv.org/html/2602.12670v4): Best available evidence on skill count, length and self-generated skills.
- [Evaluating AGENTS.md (v3)](https://arxiv.org/html/2602.11988v3): Controlled evidence that generic context files add cost without a significant success gain.
- [Tool search tool (Anthropic)](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool): Explicit thresholds and API constraints for large tool sets.
- [Programmatic tool calling (Anthropic)](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling): Reports where the technique does not help, along with its incompatibilities.
- [Claude Code hooks reference](https://code.claude.com/docs/en/hooks): Exit-code and fail-open semantics needed for real guardrails.
- [How Claude remembers your project](https://code.claude.com/docs/en/memory): Current AGENTS.md and CLAUDE.md loading rules.

## Not found or not confirmed

- No universal, model-independent tool-count threshold. The 30-50 figure is Anthropic's own statement, and academic results vary by setup.
- No study found that isolates the effect of tool description quality or length on selection accuracy.
- A usable test of whether a rules file prevents boundary crossings. The 'Markdown Is Not a Firewall' preprint (arXiv 2611.27112) had a gating error and small samples, so it returned no verdict on that question.
- The full text of the AGENTS.md efficiency paper (arXiv 2601.20404, finding 25). Only its abstract was read, on 2026-12-27, so the cost evidence stays contested.
- Vulnerability rates of 26-36% for public skills (arXiv 2601.10338, Snyk) appeared only in search results and were not verified at the source.
- Independent adoption or production-quality evidence for A2A. AGENTS.md's 'over 60k projects' is self-reported by its site.
- Complete reading of several long pages. Hooks, skills, sub-agents, the A2A specification and SkillsBench were read partly or through an extraction model, so confirm exact wording before quoting. A local text search over saved copies of the fetched pages was blocked by the session's permission check; I left those files alone and re-requested parts of three public pages (Claude Code memory, programmatic tool calling, Claude Code MCP) instead.
- Current client support for the Skills over MCP extension beyond Claude Code. The official page says SDK and host support is still being implemented.

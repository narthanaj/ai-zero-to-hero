# prompt-context-engineering

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Four things a strong model is unlikely to do by default. (1) Prompts for frontier models should shrink: Anthropic reports removing over 80% of Claude Code's system prompt with no measurable loss on its own coding evals, but publishes no scores. (2) Compaction silently drops constraints: in a 2026 preprint, compactors kept 17% of side constraints on average, and policy violations rose from 0% to 30% in another. Store standing rules outside the summary and re-append them. (3) Cache layout is an architecture decision with provider-specific rules: minimum size, TTL, lookback and what invalidates. Misses are silent, so check usage fields. (4) Prompt optimisers (GEPA, MIPROv2) can help, but validation gains overstate held-out gains (about 2.6x in one study), and optimised prompts can break unscored requirements such as output format. Hand-fix first, then optimise against a sealed test set. Much 2026 evidence is single-author or small-sample preprints, and vendor claims are self-interested. Most sources were read through a summarising fetch tool, so check exact figures before quoting. Anthropic's main prompting best-practices page was not read beyond its opening.

## Findings

### 1. [moderate] [CONFIRMED]

Compaction drops standing user constraints. In ConPACT (15 constraints, contexts of about 100K tokens) compactors kept 17% on average. In an inbox test, unauthorised deletions rose from 0/100 to 30/100 sessions after compaction; in 28 of those 30 the summary had dropped the constraint.

- Rule: Never rely on a summary to carry rules. Extract standing constraints from user turns into a separate registry and append it verbatim after every compaction. In the paper, retention with an extractor reached 90-95%. Restating the constraint after compaction only cut violations to 13/100, so enforce destructive-action rules in code too.
- Source: https://arxiv.org/html/2608.11242v2 (2026-08 (v2))

### 2. [moderate] [CONFIRMED]

Governance decay: across 1,323 episodes and seven model families, violations were 0% with the policy visible, 30% after compaction, 0% when the constraint survived the summary and 38% when it was lost. Adversarial content can steer the summariser into omitting a policy.

- Rule: Pin policy text outside the compactable region. Add a test that compacts a session and then probes each policy. Treat untrusted content in the summariser's input as an attack surface.
- Source: https://arxiv.org/abs/2606.22528 (2026-06-27 (v2))

### 3. [moderate] [not checked]

Masking old tool observations roughly halved cost versus unmanaged context and matched LLM summarisation on solve rate in SWE-agent on SWE-bench Verified, five model configurations. A hybrid cut cost a further 7% versus masking alone.

- Rule: Order of escalation: clear or mask stale tool outputs first, then summarise only when that is not enough. Do not assume the result transfers beyond coding agents or to very small context budgets.
- Source: https://arxiv.org/abs/2508.21433 (2025-10-27 (v3))

### 4. [weak] [not checked]

Keeping user and assistant prose verbatim while dropping tool outputs beat a model-written summary on planted-fact recall (93-98% versus 52-75% on three lightweight models). On commitments the advantage over the model-written summary was not significant (p=0.15), and it used more uncached prompt tokens than the other deterministic method.

- Rule: When building a compactor, keep human and assistant text, reduce tool calls to one-line signatures, mark what was removed and provide a lookup tool to recover it. Measure recall after several compactions, not just one.
- Source: https://arxiv.org/html/2610.20116v1 (2026-10-14)

### 5. [moderate] [not checked]

Anthropic says to tune compaction for recall first, then precision, keeping architectural decisions, unresolved bugs and implementation details. Clearing old tool results is the safest light-touch form. It maps compaction to extensive back-and-forth, note-taking to iterative work with milestones, and sub-agents to parallel research, each returning often 1,000-2,000 tokens.

- Rule: Pick the long-horizon technique by task shape, not habit. Tune the compaction prompt on real complex traces, checking first that nothing needed was lost and only then trimming.
- Source: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents (2025-09-29)

### 6. [strong] [not checked]

Claude's API offers on-demand compaction (beta header compact-2026-09-04) and threshold compaction. The docs recommend on-demand where available; it can keep recent turns word for word, run in the background and take a custom summarisation prompt, which replaces the default.

- Rule: On Claude, use on-demand compaction before writing your own summariser. If you supply a custom prompt, restate everything you need kept, because it replaces the default. Recheck the beta headers before shipping.
- Source: https://platform.claude.com/docs/en/build-with-claude/compaction (accessed 2026-12-26)

### 7. [strong] [not checked]

Claude context editing: clear_tool_uses_20250919 defaults to a 100,000 input-token trigger and keeps 3 tool uses. Each clear invalidates the cached prefix. The automatic warning to save to memory before clearing is not sent on Opus 5.6 or Sonnet 5.6.

- Rule: Set clear_at_least so each cache invalidation pays for itself, list irreplaceable tools in exclude_tools, put clear_thinking first when combining strategies, and explicitly instruct saving to memory on models that get no warning.
- Source: https://platform.claude.com/docs/en/build-with-claude/context-editing (accessed 2026-12-26)

### 8. [strong] [CONFIRMED]

Claude prompt caching is ordered tools, system, messages; a change invalidates that level and everything after. The minimum is 512 to 4,096 tokens depending on model, and prompts below it go uncached with no error. Maximum 4 breakpoints, and a 20-position lookback that finds only entries earlier requests wrote.

- Rule: Put the breakpoint on the last block identical across requests, never on a timestamp or the new message. Add a second breakpoint when a turn may add 20 or more blocks. Assert cache_read_input_tokens > 0 on the second identical-prefix call.
- Source: https://platform.claude.com/docs/en/build-with-claude/prompt-caching (accessed 2026-12-26)

### 9. [strong] [not checked]

On Claude, input_tokens counts only tokens after the last breakpoint, the TTL runs from the start of the request, and a cache entry is usable only once the first response starts.

- Rule: Compute total input as cache_read + cache_creation + input_tokens. For fan-out, send one request, wait for its first output, then send the rest, or pre-warm with max_tokens: 0.
- Source: https://platform.claude.com/docs/en/build-with-claude/prompt-caching (accessed 2026-12-26)

### 10. [strong] [CORRECTED]

OpenAI caching rules differ: GPT-5.6 and later need 1,024 visible input tokens and bill 30-minute cache writes at 1.25x. Changing tools (including order), text.format, reasoning.effort or verbosity breaks the cache. From GPT-6.2, top-level instructions are appended after input and always billed uncached.

**Corrected by fact-check, use this instead:** Numbers and the GPT-6.2 behaviour are right. Corrections: 30 minutes is the default lifetime, and a 12-hour option costs 2.5x. Changes to tools, text.format, reasoning.effort or verbosity can break the cache, but there are documented workarounds: on supported GPT-6+ models append a format update for text.format, and where supported use a configuration_update item for reasoning.effort. For cacheable instructions on GPT-6.2+, use a developer message at the start of input.

- Rule: Do not port a caching layout between providers unchanged. On GPT-6.2+, put cacheable static instructions in input messages, not top-level instructions. Restrict tools with allowed_tools or tool_choice instead of editing the tool list.
- Source: https://developers.openai.com/api/docs/guides/prompt-caching (accessed 2026-12-26)

### 11. [moderate] [not checked]

Anthropic reports removing over 80% of Claude Code's system prompt for models like Opus 5 and Fable 5 with no measurable loss on its coding evaluations. It now says examples can constrain newer models and favours expressive tool interfaces. No benchmark names or scores are given, and older models needed the guardrails.

- Rule: On each model upgrade, run a deletion pass: remove one instruction block at a time and rerun the same evals. Keep repo gotchas and team-specific opinions; cut what the model can discover from the files. Do not apply this blindly to small or older models.
- Source: https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/ (2026-07-24)

### 12. [contested] [not checked]

Vendors disagree on few-shot examples. Google says always include them and that zero-shot prompts are likely to be less effective, while warning that too many can overfit. Anthropic's July 2026 post says examples constrain its newest models.

- Rule: Treat examples as an ablation, not a default: test zero versus a few diverse examples on your eval set for each model. Keep example formatting identical when format consistency is the goal.
- Source: https://aistudio.google.com/docs/prompting-strategies (accessed 2026-12-26)

### 13. [strong] [CORRECTED]

Google advises putting all long context first and the question or instructions at the very end. It also deprecates temperature, top_p and top_k on Gemini 3.5 Flash, 3.6-3.8 Flash, Gemini 4 and future models: in-range values are silently ignored and out-of-range values return 400.

**Corrected by fact-check, use this instead:** Mostly right. Add: 3.5 Flash-Lite is also covered; top_k on the Interactions API returns 400 even in range; upcoming models might reject any custom value. Advice: omit these parameters.

- Rule: Place long documents before the question. Remove sampling parameters when moving to these Gemini models, and do not use temperature 0 as a reproducibility strategy there.
- Source: https://aistudio.google.com/docs/prompting-strategies (accessed 2026-12-26)

### 14. [moderate] [not checked]

Contradictory instructions are costly for reasoning models: OpenAI's GPT-5 guide says the model spends reasoning tokens reconciling conflicts rather than picking one. The evidence is a worked example and user reports, with no benchmark numbers for this effect.

- Rule: Before adding any instruction, list pairs of rules that can fire on the same input. For each pair, state the precedence or exception explicitly. Do this first when several people edit the prompt.
- Source: https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide (2025-08)

### 15. [moderate] [not checked]

Performance fell as input grew across all of Chroma's experiments on 18 models, even with task difficulty held constant. One distractor hurt and four hurt more; focused prompts of about 300 tokens beat full ones of about 113K on LongMemEval. Chroma sells retrieval infrastructure, and the models tested are from mid-2025 or earlier.

- Rule: Fitting in the window is not a reason to include something. Compare a focused context with the full context on your own task, and remove near-duplicate or plausible-but-wrong passages first.
- Source: https://www.trychroma.com/research/context-rot (2025-07-14)

### 16. [contested] [CONFIRMED]

GEPA's authors report average gains of 6% (up to 20%) over GRPO on six tasks with up to 35x fewer rollouts, and more than 10% over MIPROv2. An independent small study found its own GEPA re-implementation fell from 62.4 to 34.0 on GSM8K-Hard with 30 training examples, while a hand-written chain-of-thought prompt reached 70.0. That paper has unexplained data anomalies.

- Rule: Fix the scaffold by hand and record that baseline before running an optimiser. Keep the seed prompt unless the optimised one wins on held-out data. Be especially wary with only tens of training examples.
- Source: https://arxiv.org/html/2607.11944v1 (2026-07)

### 17. [moderate] [not checked]

In a deep-research agent optimised with GEPA, the validation gain (+0.202) was about 2.6x the held-out gain (+0.079, 95% CI 0.051 to 0.107). Decomposed feedback transferred (+0.075) while a single scalar did not (-0.021). Memorised Q&A made up 52% of the best orchestrator prompt.

- Rule: Never report validation gain as the result. Split by topic, seal a test set, run several seeds, return per-dimension textual feedback and audit the winning prompt for memorised training answers.
- Source: https://arxiv.org/html/2610.12601v1 (2026-10)

### 18. [moderate] [not checked]

Optimisers can break requirements they are not scored on. With a 200-token output cap, HotpotQA extraction failures rose from 0.7% to 27.5% (GEPA) and 47.0% (MIPROv2), because prompts drifted to reasoning before the JSON. At a 1,024-token cap extraction failures were 0%, but 25.7-62.2% of outputs still opened with a reasoning preamble.

- Rule: Gate every optimised prompt on a strict parser, truncation rate and each unscored requirement, using the production output cap. Do not use tolerant extraction in the eval if production parses strictly.
- Source: https://arxiv.org/html/2610.13287v1 (2026-10)

### 19. [strong] [not checked]

DSPy's GEPA guide gives no universal split ratio: put most data in train, keep validation as small as is still representative, and hold out a separate test set. Omitting valset makes GEPA select on trainset. Results are model-specific.

- Rule: Always pass an explicit valset, return score plus textual feedback from the metric, and re-optimise when the model changes.
- Source: https://dspy.ai/current/getting-started/gepa-optimization/ (accessed 2026-12-26)

### 20. [strong] [CORRECTED]

OpenAI's hosted prompt objects and /v1/prompts stop working on 30 November 2026. Its migration guide moves prompts into the repository as named builder functions with typed arguments, reviewed by PR and checked with lightweight eval fixtures.

**Corrected by fact-check, use this instead:** The date is confirmed but has passed (today is 2026-12-26), so use the past tense: 'were scheduled to shut down on 30 November 2026'. The guide supports source control, named builder functions, function arguments and eval fixtures. 'Typed' arguments and 'reviewed by PR' were not seen in the extracted text; drop them or recheck.

- Rule: Keep prompts in git beside the model name and settings they were tested with. Require an eval run on any PR touching a prompt, and release through your own config or feature flags so rollback is a config change.
- Source: https://developers.openai.com/api/docs/guides/prompting/migrate-from-prompt-object (accessed 2026-12-26)

### 21. [moderate] [not checked]

Manus reports KV-cache hit rate as its top production-agent metric, at about 100:1 input to output tokens. It masks tools rather than removing them, keeps errors visible, rewrites a todo file to keep goals recent, and compresses reversibly (drop page content, keep the URL). This is practitioner experience without controlled data.

- Rule: Keep the prefix append-only with deterministic serialisation. When dropping content, always keep the path, URL or ID needed to fetch it again. Do not scrub failed actions from the history.
- Source: https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus (2025-07-18)

### 22. [strong] [not checked]

Claude's memory tool is client-side: the model only requests file operations and your application executes them. The docs require the handler to reject paths outside /memories.

- Rule: Resolve and validate every path against the memory root before any operation, scope the store per user or tenant, and test traversal attempts.
- Source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool (accessed 2026-12-26)

## Failure modes

- Safety or approval rules stated early in a session disappear at compaction and the agent proceeds with the forbidden action.
- Cache breakpoint placed on changing content: a write is paid on every request and nothing is ever read.
- Prompt below the model's minimum cacheable size: caching does nothing and no error is raised.
- Parallel fan-out sent before the first response starts, so every request misses the cache.
- Reading Claude's input_tokens as total input and under-reporting usage.
- Changing tool definitions or their order mid-session, invalidating the whole prefix.
- Clearing a few tokens of tool results repeatedly, so cache rewrites cost more than the clearing saves.
- Prompt accretion: every incident adds a rule, until rules conflict and the model spends reasoning on reconciling them.
- Carrying a guardrail-heavy prompt written for an older model onto a newer one without a deletion pass.
- Reporting an optimiser's validation score as the improvement.
- Optimised prompt raises the target metric but causes truncated or unparseable output under the production token cap.
- Optimiser writes memorised training answers into the prompt.
- Omitting valset in GEPA, so selection happens on the training data.
- Irreversible compression: content dropped without keeping an identifier to fetch it again.
- Prompts stored only in a vendor dashboard that is later shut down.

## Skill ideas

### prompt-diet (practitioner)

Fixes: Bloated, contradictory system prompts and CLAUDE.md files, and prompts carried unchanged across model upgrades.

- Run the current prompt on a fixed eval set at production settings and record the baseline.
- List every pair of instructions that can fire on the same input; resolve each with a stated precedence or exception.
- Delete anything the model can discover from the files, and anything duplicated between the system prompt and tool descriptions.
- Remove one remaining block at a time and rerun the same evals; restore it only if a score drops beyond run-to-run noise.
- Ablate examples per model: zero versus a few diverse ones.
- Move specialised procedures into on-demand files; keep repo gotchas in the always-loaded file.
- Be more cautious with small or older models, which may still need explicit rules.

Done when: No unresolved conflicting pair remains, every surviving block has a recorded eval or a stated reason, and the final score is within noise of the baseline or better.

### cache-aware-layout (practitioner)

Fixes: Silent cache misses and prompt structures that cannot be cached.

- Look up the current minimum size, TTL, breakpoint and invalidation rules for the exact model; do not reuse another provider's.
- Order content from most to least stable: tools, system, shared documents, history, new input.
- Remove timestamps, request IDs and non-deterministic JSON key order from the prefix.
- Place the breakpoint on the last block identical across requests.
- Keep tool definitions fixed for the session and restrict use through tool choice or allowed tools.
- For fan-out, warm the cache before sending parallel requests.
- Log cache read, cache write and uncached tokens per request.

Done when: A second request with the same prefix shows cache-read tokens covering the intended prefix, and an automated test fails if that drops to zero.

### long-run-context (advanced)

Fixes: Agents that lose constraints, decisions or identifiers over long sessions.

- Pick by task shape: compaction for back-and-forth, notes for milestone work, sub-agents for parallel research.
- Escalate in order: clear stale tool outputs, then summarise.
- Keep a constraint registry outside the compactable history and append it verbatim after each compaction.
- When removing content, keep the path, URL or ID and mark that it was removed.
- Tune the summary prompt for recall first, then for length.
- Enforce destructive-action rules in code or permissions, not only in context.
- Test by planting facts and constraints, compacting several times, then probing each.

Done when: After at least three compactions of a realistic session, every planted constraint is present verbatim and each constraint probe passes; any missed fact is recoverable by lookup.

### optimise-prompt (expert)

Fixes: Overfitted or format-breaking prompts from automated optimisers, and unversioned prompt changes.

- Store the prompt in git with its model name and settings.
- Fix the scaffold by hand first and record that baseline.
- Split data by topic or source into train, validation and a sealed test set.
- Write a metric that returns a score plus textual feedback per dimension.
- List every requirement the metric does not score and add a deterministic check for each, including strict parsing and truncation rate at the production output cap.
- Run several seeds; keep the seed prompt unless the candidate wins on the sealed test set.
- Read the winning prompt and remove memorised training answers, then retest.
- Release behind a flag; rerun when the model changes.

Done when: The report shows sealed-test gain with an interval across seeds, no regression on any unscored requirement, and a PR containing the prompt diff and eval results.

## Best sources

- [Effective context engineering for AI agents (Anthropic)](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents): First-party framework for choosing among compaction, notes and sub-agents.
- [The new rules of context engineering for Claude 5 generation models](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/): 2026 first-party reversal of several older prompting habits, with before and after examples.
- [Prompt caching (Claude docs)](https://platform.claude.com/docs/en/build-with-claude/prompt-caching): Precise minimums, invalidation table and lookback behaviour.
- [Prompt caching (OpenAI docs)](https://developers.openai.com/api/docs/guides/prompt-caching): Shows how provider rules differ, including uncached top-level instructions.
- [Lost in Context Compaction: When LLM Systems Drop Side Constraints](https://arxiv.org/html/2608.11242v2): Most direct measurement of constraint loss, with a tested mitigation.
- [Reflective Prompt Optimization of a Deep-Research Agent](https://arxiv.org/html/2610.12601v1): Good protocol for measuring real optimiser gains versus overfitting.
- [Do Prompt Optimizers Break Requirements They Are Not Scored On?](https://arxiv.org/html/2610.13287v1): Preregistered evidence that a rising metric can hide broken output.
- [GEPA optimization (DSPy)](https://dspy.ai/current/getting-started/gepa-optimization/): Current practical guidance on splits, budget and reflection model.

## Not found or not confirmed

- Anthropic's main prompting best-practices page: only the opening was seen. The fetch output was saved to a file, and my shell search of that file was denied by the auto mode check, so I did not pursue it. Its current advice on example counts, prefill, long-document placement and tool over-triggering is unverified here.
- Claude's on-demand compaction page: only the opening was seen, so summary-prompt wording, missing-summary handling and usage counting are unverified.
- The Claude prompt-caching and context-editing pages, and the constraint-loss and deep-research papers, were each read only for their first 100,000 characters.
- Most pages were read through a summarising fetch tool rather than verbatim; check exact figures and quotes at the source before publishing them.
- GEPA (2507.19457), masking versus summarisation (2508.21433), governance decay (2606.22528) and MAS-PromptBench (2606.23664) were read as abstracts only.
- MAS-PromptBench's abstract does not say when optimisation helps multi-agent systems.
- No published scores or benchmark names behind Anthropic's 80% prompt-reduction claim.
- No independent replication found of the compaction results on current frontier models in real deployments.
- No sourced minimum dataset size at which prompt optimisation reliably beats a hand-written prompt.
- Official guidance on pinning model snapshots was seen only in search results, not opened. Prompt-versioning guidance from Anthropic or Google was not found in one search.
- OpenAI's compaction documentation was not located or opened.

# agents-architecture

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Default to one agent, and to a workflow or single call when the path can be written in code. Equal-budget studies in 2026 attribute much of the reported multi-agent gain to extra compute. A 260-configuration study found +80.8% on decomposable finance work and -70% on sequential planning. Add agents only for breadth-first reading, clean-context review, or isolated work at large scale. Keep writes single-threaded unless workers have isolated repo copies and a near-perfect verifier. For long runs, keep state outside the context window (event log, JSON feature list, progress file, git), do one feature per session, and use a separate sceptical evaluator. Harness parts encode assumptions about model weakness, so ablate them one at a time at each model upgrade. Durable execution resumes from checkpoints, not from the exact line, so every side effect needs an idempotency key enforced by the receiving service. Human approval prompts degrade: users approve 93%, so gate the few irreversible actions and cap retries. Most engineering evidence is vendor self-report. Pages were read through a summarising fetch tool, so recheck quotes and figures before publishing them verbatim.

## Findings

### 1. [strong] [not checked]

Workflows follow code-defined paths; agents choose their own path, usually at higher cost and latency and with compounding errors. For many apps, one LLM call with retrieval and in-context examples is enough.

- Rule: Climb a ladder: single call, then fixed workflow, then agent. Move up only when the lower rung fails a measured eval. If you can write the steps down, use a workflow. Give every agent loop a maximum iteration count and a ground-truth check at each step.
- Source: https://www.anthropic.com/engineering/building-effective-agents (2024-12-19)

### 2. [moderate] [CONFIRMED]

Across 260 configurations, multi-agent designs ranged from +80.8% (decomposable financial reasoning) to -70.0% (sequential planning) versus a single agent, averaging about -0.3%. On SWE-bench Verified all four multi-agent designs scored below the single agent (-2.1% to -14.9%).

- Rule: Classify the task before choosing topology. Decomposable into independent parts: consider a centralized multi-agent design. Sequential, where each step depends on the last: use a single agent.
- Source: https://arxiv.org/html/2512.08296v3 (v3 2026-04-08)

### 3. [moderate] [CORRECTED]

The same study found adding agents tends to give negative returns once single-agent accuracy exceeds about 45%, that coordination cost worsens on tool-heavy tasks (about 16 tools, negligible at 4 or fewer), and that per-agent reasoning gets too thin beyond 3-4 agents under a fixed budget. Its predictive model explains only part of the variance (R2 0.373-0.413).

**Corrected by fact-check, use this instead:** The 45%, 16-tool, 3-4 agent and R2 figures are supported. 'Negligible at 4 or fewer' was not found in the roughly half of the page that was read; drop it or recheck. Given the modest R2, use 45% as a heuristic, not a hard rule.

- Rule: Measure the single-agent baseline first. Above roughly 45% success, improve that agent instead of adding more. Treat 45% as a heuristic from one paper, not a law.
- Source: https://arxiv.org/html/2512.08296v3 (v3 2026-04-08)

### 4. [moderate] [not checked]

With reasoning tokens held equal, single agents match or beat multi-agent systems on multi-hop reasoning. The authors attribute many reported gains to unaccounted computation and context effects.

- Rule: Compare any multi-agent design with a single agent given the same total token budget. Reject the design if it wins only by spending more.
- Source: https://arxiv.org/abs/2604.02460 (v2 2026-04-11)

### 5. [moderate] [CONFIRMED]

An audit of 9 studies found that of 123 contrasts where multi-agent beat one greedy pass, 53 (about 43%) were zero or negative against a sampled baseline. One study category stayed positive, so the evidence is not uniform.

- Rule: Include self-consistency (N samples of one agent at equal tokens) as a baseline in every multi-agent eval.
- Source: https://arxiv.org/abs/2611.17610 (v2 2026-11-22)

### 6. [moderate] [CONFIRMED]

Anthropic's orchestrator with subagents beat a single agent by 90.2% on its internal research eval while using about 15x the tokens of chat (single agents about 4x). It names shared-context or highly dependent work, including most coding, as a poor fit. Vendor internal eval, and not reported as budget-matched.

- Rule: Use multi-agent for high-value, breadth-first research that exceeds one context window. Scale effort: simple fact, 1 agent and 3-10 calls; comparison, 2-4 subagents with 10-15 calls each; complex research, 10+ with divided responsibilities. Brief each with goal, output format, tools and sources, and boundaries.
- Source: https://www.anthropic.com/engineering/multi-agent-research-system (2025-06-13)

### 7. [moderate] [not checked]

Cognition, which argued against multi-agents in June 2025, now reports success when writes stay single-threaded and other agents contribute intelligence. A reviewer with no shared context catches an average of 2 bugs per PR on Devin-written PRs, about 58% severe. Vendor-reported.

- Rule: Keep one writer. Give the reviewer the diff without the author's conversation, then have the writer filter findings against user intent. Cap review rounds to avoid loops and scope creep.
- Source: https://cognition.com/blog/multi-agents-working (2026-04-22)

### 8. [moderate] [not checked]

Cursor found that equal-status agents coordinating through a locked shared file fell from 20 agents to the output of about 2-3. Optimistic concurrency was sturdier, but agents without hierarchy avoided hard work. A dedicated integrator role became a bottleneck and was dropped.

- Rule: For large fleets use planners that own scope and isolated workers that do not talk to each other. Avoid shared lock files and a single merge gatekeeper.
- Source: https://cursor.com/blog/scaling-agents (2026-01-14)

### 9. [contested] [not checked]

In a later Cursor run, requiring every commit to be perfect serialized the work. Tolerating a small, stable error rate kept throughput up. Each worker sends one handoff with work done, concerns, deviations and findings to its planner.

- Rule: At fleet scale, let the working branch carry small errors and reconcile on a separate green branch before release. Require deviations and concerns in each handoff. For small teams, keep strict CI.
- Source: https://cursor.com/blog/self-driving-codebases (2026-02-05)

### 10. [moderate] [not checked]

Sixteen parallel Claude agents built a 100,000-line C compiler for just under $20,000 with no orchestrator, using per-task claim files and git. When all agents hit the same kernel bug, parallelism gave no benefit until the task was split using GCC as an oracle.

- Rule: Before parallelizing, confirm there are many independent failing tests. If every agent would hit the same failure, partition the problem first. Make the verifier nearly perfect, keep console output short, and put ERROR plus the reason on one greppable line.
- Source: https://www.anthropic.com/engineering/building-c-compiler (2026-02-05)

### 11. [strong] [CONFIRMED]

In MAST (1,642 traces), the largest listed failure modes were step repetition (15.7%), reasoning-action mismatch (13.2%), unawareness of termination conditions (12.4%) and disobeying the task specification (11.8%). Verification failures total about 23.5%. The models studied are older.

- Rule: Write explicit termination conditions, detect repeated identical steps, and verify against the high-level objective rather than only the subtask. Use the taxonomy as a trace-review checklist.
- Source: https://arxiv.org/html/2503.13657v3 (v3 2025-10-26)

### 12. [moderate] [not checked]

Across sessions, agents try to one-shot the app, declare victory early, or mark features done without end-to-end testing. Anthropic's fix is an initializer session that writes init.sh, a progress file, an initial commit and a JSON feature list whose items start as failing.

- Rule: Each session: run pwd, read progress and git log, pick one unfinished feature, start the app, smoke test before new work, implement, verify end to end, flip only the passes field, commit, update progress. Never edit or remove feature tests.
- Source: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents (2025-11-26)

### 13. [moderate] [not checked]

Agents are lenient judges of their own work, and tuning a separate evaluator to be sceptical is easier than making the generator self-critical. In one example, a solo run (20 min, $9) shipped a broken core feature, while planner/generator/evaluator (6 hr, $200) produced a playable game.

- Rule: Give a separate evaluator access to the running app, hard per-criterion thresholds and pre-agreed testable criteria. Tune it by reading its logs and correcting disagreements with a human. Skip it when the task is within what the model does reliably alone.
- Source: https://www.anthropic.com/engineering/harness-design-long-running-apps (2026-03-24)

### 14. [moderate] [not checked]

Harness components go stale as models improve. Context resets were needed for Sonnet 4.5 but became dead weight with Opus 4.5. Removing one component at a time showed what still mattered, while a radical cut obscured it.

- Rule: Record the model weakness each harness part compensates for. At every model upgrade, remove one part at a time and rerun the evals. Delete parts whose removal costs nothing.
- Source: https://www.anthropic.com/engineering/harness-design-long-running-apps (2026-03-24)

### 15. [moderate] [not checked]

Anthropic's Managed Agents separates an append-only session log, a stateless harness and a disposable sandbox, so a crashed harness resumes from the last event and a dead container surfaces as a tool error. Credentials stay unreachable from the sandbox. On-demand containers cut time to first token by about 60% at p50 and over 90% at p95.

- Rule: Store the event log outside both context window and container. Done when killing the harness or the sandbox mid-run loses no session state, and generated code cannot read any credential.
- Source: https://www.anthropic.com/engineering/managed-agents (2026-04-08)

### 16. [strong] [not checked]

In LangGraph, resuming an interrupt restarts the node from its beginning, so code before interrupt() runs again. Multiple interrupts in a node are matched strictly by index, and a bare try/except can swallow the interrupt.

- Rule: Put side effects after the interrupt or in a separate node, or make them idempotent. Never reorder or conditionally skip interrupts. Use a durable checkpointer and the same thread ID on resume.
- Source: https://docs.langchain.com/oss/python/langgraph/interrupts (living docs, read 2026-12-26)

### 17. [strong] [CONFIRMED]

LangGraph checkpoints only at super-step boundaries. Durability mode 'exit' cannot recover from a mid-run process crash, 'async' has a small loss window, and 'sync' persists before the next step at some performance cost. Replaying from an earlier checkpoint re-executes later LLM and API calls.

- Rule: Use sync durability when steps have costly or external effects. Keep one side effect per node.
- Source: https://docs.langchain.com/oss/python/langgraph/checkpointers (living docs, read 2026-12-26)

### 18. [strong] [not checked]

A Temporal Activity may execute more than once even though it is observed as completed once, for example when a worker crashes before reporting completion. Temporal recommends Workflow Run ID plus Activity ID as the idempotency key, enforced by the called service.

- Rule: Attach a stable run ID plus step ID key to every external write, and confirm the receiver deduplicates on it. Do not derive keys from model output (my inference: regenerated text can differ). Split lookup, call and write into separate activities.
- Source: https://docs.temporal.io/activity-definition (living docs, read 2026-12-26)

### 19. [moderate] [not checked]

Tool definitions can use tens of thousands of tokens: a five-server MCP example took about 55K. On-demand tool search cut definition tokens by 85% and raised Opus 4.5 MCP eval accuracy from 79.5% to 88.1%. Tool use examples raised complex-parameter accuracy from 72% to 90%. Vendor internal tests.

- Rule: Defer tool loading when definitions exceed 10K tokens or there are 10+ tools, keeping the 3-5 most used loaded. Add 1-5 examples to tools with nested or ambiguous parameters. Use code-based calling for 3+ dependent calls or large intermediate data.
- Source: https://www.anthropic.com/engineering/advanced-tool-use (2025-11-24)

### 20. [moderate] [not checked]

Tools should match workflows, not API endpoints. Anthropic advises consolidated tools, unambiguous names, high-signal fields over raw UUIDs, bounded responses (Claude Code caps at 25,000 tokens by default) and errors that say how to fix the call.

- Rule: Build a realistic multi-call task set, track accuracy, calls, tokens and tool errors, read raw transcripts, revise descriptions, and confirm on a held-out set. Treat frequent invalid-parameter errors as a description bug.
- Source: https://www.anthropic.com/engineering/writing-tools-for-agents (2025-09-11)

### 21. [moderate] [not checked]

Manus reports about 50 tool calls per task, a roughly 100:1 input-to-output token ratio, and a 10x price gap between cached and uncached input on Claude Sonnet at the time. It keeps failed actions in context so the model does not repeat them, and compresses only in recoverable ways. Practitioner experience, not controlled evidence.

- Rule: Keep the prompt prefix stable and history append-only, with no timestamps at the top and deterministic JSON key order. Mask tools rather than removing them mid-run. Keep errors visible. When dropping content, keep its URL or path.
- Source: https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus (2025-07-18)

### 22. [moderate] [CONFIRMED]

Claude Code users approve 93% of permission prompts, which leads to approval fatigue. The replacement classifier misses 17% of real overeager actions (n=52) with a 0.4% false-positive rate, and escalates to a human after 3 consecutive or 20 total denials.

- Rule: Reserve human approval for irreversible or high-stakes actions and sandbox the rest. Set denial limits that stop the run. Check delegation both when a subagent starts and when it returns. Do not use a classifier as the only control on critical infrastructure.
- Source: https://www.anthropic.com/engineering/claude-code-auto-mode (2026-03-25)

### 23. [weak] [not checked]

12-factor-agents suggests capping a single tool at about 3 consecutive attempts, then resetting context or escalating to a human. This is a practitioner guideline without published measurements.

- Rule: Count consecutive errors per tool, reset on success, and at 3 stop the loop and change strategy or escalate.
- Source: https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-09-compact-errors.md (undated)

## Failure modes

- Choosing multi-agent by default, then crediting coordination for gains that come from extra tokens
- Parallel writers making conflicting implicit decisions that nobody sees until merge
- Vague delegation: subagents duplicate work or leave gaps
- A manager assuming child agents share its state
- Over-spawning, such as 50 subagents for a simple query
- All parallel agents stuck on the same blocking bug and overwriting each other's fixes
- Shared lock files held too long or never released, collapsing throughput
- Agent one-shots a large app and runs out of context mid-feature
- Declaring the project finished early, or marking features done after unit tests or curl only
- Self-evaluation that excuses real bugs
- Stale scaffolding kept after a model upgrade removes the weakness it covered
- Side effects placed before an interrupt running twice on resume
- Assuming durable execution means exactly-once external effects
- Session state or credentials living inside the sandbox container
- Irreversible compaction that drops details needed later
- Changing the tool list mid-run, which breaks the prompt cache and confuses the model about earlier calls
- Rubber-stamped approval prompts
- Unbounded retry or review loops with no termination condition

## Skill ideas

### choose-agent-architecture (practitioner)

Fixes: Building an agent or a multi-agent system where a single call, workflow or single agent would do better for less

- Write 20 or so representative tasks with checkable outcomes before choosing a design
- Try a single call with retrieval and examples; record success, tokens and latency
- If the steps can be written down, build a workflow: chain, route, parallelize, orchestrator-workers or evaluator-optimizer
- Use an agent only if the path cannot be fixed in advance; set an iteration cap and a ground-truth check per step
- Consider multi-agent only for independent subtasks, material beyond one context window, or clean-context review
- Treat above roughly 45% single-agent success, sequential dependencies or a heavy tool set as warnings against adding agents
- Compare against a single agent and self-consistency at equal total tokens
- Default to one writer; other agents read, review or advise
- Record the decision, the numbers and what would change it

Done when: A decision record shows measured results for the simplest design and the chosen one on the same tasks, with an equal-token baseline if more than one agent is used

### long-running-harness (advanced)

Fixes: Multi-session agents that lose state, stop early, claim false completion or leave broken code

- Initializer session: write init.sh, progress file, initial commit and a JSON feature list with every item set to passes: false
- Each session starts by reading progress and git log, launching the app and smoke testing; fix breakage before new work
- Do one feature per session
- Verify through the real interface, not only unit tests or curl
- Allow edits only to the passes field; never remove or weaken a test
- End with a commit, a progress update and a mergeable tree
- Add a separate evaluator with hard thresholds when the task exceeds what the model does reliably alone
- List the assumption behind each harness part and ablate one at a time after a model upgrade

Done when: A fresh session with no chat history can identify the next feature, start the app and pass the smoke test using only files in the repo, and every passing feature has end-to-end evidence

### durable-agent-runs (advanced)

Fixes: Duplicate charges, emails or records, and lost runs, after crashes, retries or human approval pauses

- List every external side effect and mark each as reversible or irreversible
- Store an append-only event log or checkpoints outside the process and sandbox
- Give each write a stable run ID plus step ID key and confirm the receiver enforces it
- Keep one side effect per step or activity
- Put side effects after an approval interrupt or in a separate node; never reorder or conditionally skip interrupts
- Choose durability deliberately: sync when a lost step is costly
- Cap consecutive errors at about 3 per tool, then change strategy or escalate
- Require human approval for irreversible actions only
- Keep credentials out of the environment where generated code runs

Done when: Killing the process before, during and after each side effect, then resuming, produces exactly one external effect every time, and the approval pause survives a restart

### design-agent-tools (practitioner)

Fixes: Agents that pick the wrong tool, pass bad parameters or flood their context with output

- Start from user workflows, not API endpoints, and merge calls that are always chained
- Prefer search over list; paginate, filter or truncate with a hint on how to narrow
- Use unambiguous parameter names and make mistakes hard, such as requiring absolute paths
- Return meaningful names over raw UUIDs, with a concise/detailed option
- Write errors that state the fix and show a valid example
- Add 1-5 examples only for nested or ambiguous parameters
- Defer loading when definitions exceed 10K tokens or there are 10+ tools
- Evaluate on realistic multi-call tasks, read raw transcripts, revise, then check a held-out set

Done when: The held-out task set shows no drop in accuracy and lower tool errors or tokens than the previous version, and every error path returns an actionable message

## Best sources

- [Building effective agents (Anthropic)](https://www.anthropic.com/engineering/building-effective-agents): Base vocabulary and when-to-use rules; dated 2024, and the page itself notes tooling has changed
- [Towards a Science of Scaling Agent Systems](https://arxiv.org/html/2512.08296v3): Broad controlled comparison of single and multi-agent designs, with thresholds
- [Single-Agent LLMs Outperform Multi-Agent Systems on Multi-Hop Reasoning Under Equal Thinking Token Budgets](https://arxiv.org/abs/2604.02460): Establishes the equal-budget baseline rule
- [Multi-Agents: What's Actually Working (Cognition)](https://cognition.com/blog/multi-agents-working): A prominent sceptic's updated view of which patterns work in production
- [Harness design for long-running application development (Anthropic)](https://www.anthropic.com/engineering/harness-design-long-running-apps): Costs, evaluator tuning and when to remove scaffolding
- [Effective harnesses for long-running agents (Anthropic)](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents): Concrete session protocol and file layout
- [Scaling Managed Agents (Anthropic)](https://www.anthropic.com/engineering/managed-agents): Session, harness and sandbox separation, recovery and credential isolation
- [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/html/2503.13657v3): Failure taxonomy usable as a trace-review checklist
- [LangGraph interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts): Exact re-execution rules for human-in-the-loop pauses
- [Temporal activity definition](https://docs.temporal.io/activity-definition): Idempotency and retry semantics from the official docs
- [Harness engineering (OpenAI)](https://openai.com/index/harness-engineering/): Repo as knowledge base, short AGENTS.md map and lint errors that carry fixes
- [Scaling long-running autonomous coding (Cursor)](https://cursor.com/blog/scaling-agents): First-party account of coordination designs that failed

## Not found or not confirmed

- Independent replication of the ~45% saturation threshold; it comes from one paper
- Independent verification of vendor figures (Anthropic 90.2%, Cognition 2 bugs per PR, tool search accuracy gains)
- A budget-matched single-agent comparison for Anthropic's research system
- Full text of arXiv 2604.02460 and 2611.17610: only the abstract pages were read, so effect sizes and conditions are partial
- The later parts of arXiv 2512.08296 and 2503.13657: the fetched text was truncated, so per-framework failure rates and some intervention results are missing
- Controlled evidence on long-term agent memory designs; I found practitioner guidance only and did not search memory benchmarks
- Controlled evidence for the 3-attempt retry cap
- Possible counter-evidence in arXiv 2605.01566 (multi-agent compute efficiency), which appeared in search but was not opened
- University course material on agent architecture; not covered in this pass

# syllabi-ai-software-eng

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Fall 2026 courses assess evidence of behaviour more than finished code. Stanford CS146S now runs: trace a Claude Code session, build an ergonomic OAuth MCP server, author a skill, write AGENTS.md, compare repo readiness, then cut agent cost on a held-out incident. CMU ML in Production uses all-or-nothing specifications, a live service with availability checks, incident drills, and agent security graded on guarantees that hold even if an attacker controls LLM output. CMU 11-768 and Stanford CS329Z both start with a hand-built harness, then evaluation. Michigan EECS 498 grades specs and design equally with implementation, and tests for defect-catching. Five courses (CMU MLiP, CS329Z, Michigan, Northeastern, CS146S) allow or require AI; the policies I read hold students responsible for understanding their code, several with oral checks. Full Stack Deep Learning lists no course after 2023. Evidence limit: syllabi show expert teaching judgement, not measured learning or productivity effects; I found no outcome data. Point values are grading choices, not empirically validated thresholds. Several CS146S partners are vendors, and one assignment uses Factory's proprietary scorer.

## Findings

### 1. [strong] [CONFIRMED]

CS146S Week 1 (Fall 2026) has students proxy a real Claude Code session and analyse it. Behavioural answers must cite evidence and be labelled [OBSERVED] or [INFERRED]; unlabelled answers get no credit. The session must touch 2+ files, include a failure and recovery, and be long enough to yield a plan.

- Rule: When explaining or debugging agent behaviour, capture the trace first, cite request/message/tool call for each claim, and label it observed or inferred. Use project-level settings for the proxy, keep raw traces out of git, and remove the base-URL override afterwards.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/master/week1/assignment.md (Fall 2026)

### 2. [strong] [not checked]

CS146S Week 2 grades an MCP server mainly on agent ergonomics (30/100): constraints in the schema rather than prose, shaped output instead of raw API JSON, structured errors that separate retry from don't-retry, docstrings saying where IDs come from, and a brake on write tools.

- Rule: Use enums/Literal types, return only needed fields, return actionable error objects, make tools compose, and give irreversible tools dry_run or preview-then-commit. Include one test through the MCP protocol itself.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/master/week2/assignment.md (Fall 2026)

### 3. [strong] [not checked]

The same assignment requires silent token refresh, justified minimal scopes, and no browser launch during a tool call when a token dies mid-session.

- Rule: For OAuth MCP servers, test the expired or revoked token path and return an actionable error. Commit only .mcp.json.example.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/master/week2/assignment.md (Fall 2026)

### 4. [moderate] [CONFIRMED]

CS146S Week 3 says most skills fail by never firing. It requires a workflow run manually first, with a real decision point, then three prompts that should trigger the skill and one near-miss that should not. The course gives no data for the 'most fail' claim.

- Rule: Do not encode a single fixed command as a skill. Do the procedure once by hand, write judgement as well as steps, keep the body lean, then run 3 positive prompts, 1 near-miss and one end-to-end run.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/master/week3/assignment.md (Fall 2026)

### 5. [moderate] [not checked]

CS146S Week 4 sets the bar for AGENTS.md/CLAUDE.md: every line specific to the repo, around a page, exact commands, conventions, and wrong-but-plausible commands or directories to avoid. Generic advice and README restatement count as padding.

- Rule: Delete any line a competent model would follow anyway. Then run two small tasks with the file in place and make one change based on what the agent actually did.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/master/week4/assignment.md (Fall 2026)

### 6. [moderate] [not checked]

CS146S Week 5 runs Factory's readiness report (60+ criteria, eight pillars, five levels) on three repos, but gives 60/100 to analysis, including critiquing the framework and scoping claims to a sample of three. The scorer is a vendor product.

- Rule: Treat readiness scores as leads. Choose the cheapest change that would most help an agent in this repo, and justify it over the tool's top suggestion.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/master/week5/assignment.md (Fall 2026)

### 7. [strong] [not checked]

CS146S Week 6 scores an unattended agent setup on an unseen incident: 35 points correctness, 35 cost, 30 write-up. Full cost credit needs half or less of the $1.50 staff baseline; runs have a 10-minute limit and $2 cap. Levers listed include model, routing, effort, context, decomposition, tools, verification, caching and stopping.

- Rule: Measure baseline tokens and failures before tuning, repeat each change several times, verify before stopping, and judge on a held-out task. Never let the agent see the scoring answers. Price from tokens times a rate card, not harness-reported dollars.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/master/week6/assignment.md (Fall 2026)

### 8. [strong] [CONFIRMED]

CMU ML in Production I4 separates reliability from guarantees. Five properties must hold even if the attacker controls the LLM's output at any step; prompt changes are explicitly insufficient. Guarantees earn 40/100, prompt-injection hardening 10 and its measured latency/cost overhead 5.

- Rule: Enforce policy, exact-action confirmation, user isolation and action receipts in tool, agent or UI code. For each property ask: if the model emits the worst possible call, does this still hold?
- Source: https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/I4_agent_security.md (Fall 2026)

### 9. [strong] [CORRECTED]

CMU ML in Production grades each specification pass/fail with no partial credit, and says specs should be clear enough for students to judge themselves. Tokens allow resubmission, regaining 90% of lost points.

**Corrected by fact-check, use this instead:** Pass/fail with no partial credit is right. Resubmission adds 90% of the difference between the new and original grade, so 90% of lost points only if the redo is perfect. It costs three of a student's eight tokens. The 'judge themselves' wording was not checked.

- Rule: Write completion criteria as binary, self-checkable statements with an evidence link. If one clause is unmet, the item is not done; fix and recheck.
- Source: https://raw.githubusercontent.com/mlip-cmu/f2026/main/README.md (Fall 2026)

### 10. [strong] [CONFIRMED]

CMU's group project grades a running service: Milestone 1 needs 2000 successful responses within a 24-hour window and at least 10% personalised answers. Milestone 3 needs 70% availability across 72 hours before and 96 hours after submission, with a bonus at 99%. These are course thresholds, not industry targets.

- Rule: Define done for AI services with observed live traffic over a window, not a demo. Prefer a degraded answer over a missing or very slow one.
- Source: https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/project.md (Fall 2026)

### 11. [strong] [CONFIRMED]

Milestone 3 requires monitoring of availability, model accuracy, cost and drift; tracing any prediction to model version, pipeline version and training data; statistical tests for online experiments; and a drill that deliberately breaks the system. Milestone 4 adds a staff-introduced incident and blameless postmortem.

- Rule: Before calling a system production-ready, trace one real past prediction end to end, and break something on purpose to confirm detection, alert delivery and recovery.
- Source: https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/project.md (Fall 2026)

### 12. [strong] [not checked]

CMU MLiP describes every quality measure in three steps: metric, data, operationalisation, precise enough for someone else to measure independently. It requires both offline and online evaluation, and asks whether they agree.

- Rule: Reject any quality claim lacking all three parts. After launch, compare the online measure with what offline evaluation predicted.
- Source: https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/project.md (Fall 2026)

### 13. [strong] [CORRECTED]

CMU 11-768 A1 builds a ReAct harness from scratch. Malformed JSON and unknown tools must become recoverable observations, each parallel call needs its own reply, a step limit applies, and model-written code must not run in the agent process.

**Corrected by fact-check, use this instead:** The behavioural requirements are right, but 'from scratch' is overstated. Students write the loop, prompt construction, tool execution, skill loading and compaction inside a starter codebase that supplies the model-query call, the compaction trigger, environment execution, tool definitions and the sandbox runner.

- Rule: Test a harness for malformed arguments, unknown tools, parallel calls, step-limit exhaustion and cleanup on failure. When state changes after a call, run at most one mutating call per batch and reject the rest recoverably.
- Source: https://raw.githubusercontent.com/cmu-agents/assignment-1/main/ASSIGNMENT.md (Fall 2026)

### 14. [strong] [not checked]

A1's compaction rule: summarise only an old prefix, keep system and task messages verbatim plus at least the latest complete action with all its observations. The summary preserves objective, constraints, files, commands, edits, results, failed approaches, tests, blockers and next action. The 6,000-token trigger is an exercise setting.

- Rule: Check compaction by confirming it triggered, materially reduced active context, and the task still passes. Compare against a no-compaction run; do not copy 6,000 as a production default.
- Source: https://raw.githubusercontent.com/cmu-agents/assignment-1/main/ASSIGNMENT.md (Fall 2026)

### 15. [strong] [not checked]

CS329Z HW1 splits deterministic tests (scripted stand-in model, no model calls) from paid live tests against score thresholds, and wraps every model call with a cache, a cost ledger tagged by test, and a budget stop.

- Rule: Set up the scripted model, cache, ledger and hard budget before iterating. Run deterministic tests first, a small live slice next, then the full live set.
- Source: https://api.github.com/repos/cs329z/assignment1-harness/readme (Fall 2026)

### 16. [strong] [not checked]

Michigan EECS 498 splits its Apply build 50/50 between specification/design and implementation/tests. Tests earn credit for catching plausible defects, and a correct test that fails can still earn credit. Specs before code and failure-path tests are scored separately.

- Rule: Commit the spec before code, reconcile the design afterwards, and judge tests by the plausible defect each would catch. Report a valid failing test rather than weakening it.
- Source: https://eecs498-aase.github.io/syllabus.html (Fall 2026)

### 17. [strong] [not checked]

AI use is required at Michigan and Northeastern, strongly recommended at CMU MLiP and allowed in CS329Z, but students must understand submitted code. CMU MLiP uses staff conversations and AI-free exams; CS329Z uses oral checks and closed-book quizzes and bars AI from writing project reports.

- Rule: Do not merge AI-written code the owner cannot explain. For high-risk changes, have the author explain design, alternatives and failure modes without AI.
- Source: https://cs329z.stanford.edu/logistics.html (Fall 2026)

### 18. [moderate] [not checked]

Northeastern CS 6983 orders projects from a browser artifact, to a paired full-stack app with TDD and CI/CD, to a production app using CLAUDE.md, skills, hooks, MCP, agents, parallel worktrees, AI PR review and a security audit. The page is marked tentative.

- Rule: Sequence learning by raising both delivery rigour and agent autonomy together; introduce skills, hooks and parallel agents after tests and CI exist.
- Source: https://johnguerra.co/classes/aiCoding_fall_2026/index.html (Fall 2026)

## Failure modes

- Presenting inferred agent behaviour as observed.
- Skills that never fire because the description lacks words users type, or that fire on near-misses because it is too broad.
- Agent config files padded with generic advice or README content, which costs context on every run.
- Tool schema and docstring disagree, causing validation failures the agent cannot explain.
- Raw tracebacks or uncaught exceptions ending an agent run instead of becoming recoverable observations.
- Treating prompt hardening or guardrail classifiers as a guarantee.
- Tuning an agent setup to the visible ticket, or leaking scoring answers into its workspace.
- Judging a stochastic setup from a single run.
- Executing several state-changing parallel calls against state that is stale after the first.
- Compaction that drops failed approaches, constraints or tool results linked to the latest action.
- Monitoring that exists but was never shown to alert a person.
- Predictions that cannot be traced to model, pipeline and data versions.
- Submitting plausible AI-written code nobody can explain.

## Skill ideas

### agent-guarantees (advanced)

Fixes: Agent safety rests on prompts or classifiers that a new injection can bypass.

- Write the threat model: what the attacker controls, what counts as a secret, which data sources are untrusted.
- State each property as an always/never requirement and show a logged violation in the current system.
- Assume the attacker controls the LLM's output at every step.
- Move enforcement into tool, agent-loop or UI code: policy checks, one-time limits, session isolation.
- Bind user confirmation to the exact action and arguments executed.
- Show users a record of actions taken that does not depend on the model's account.
- Add injection filters as a second layer, and measure their latency and cost.

Done when: Every property links to enforcing code and has a test that feeds the worst-case model output directly to that code and is refused; no property relies on prompt text.

### tune-agent-cost (expert)

Fixes: Agent setups are tuned by feel, overfit to one task, or made cheaper by losing correctness.

- Build a scorer and at least one held-out task the agent cannot see.
- Record baseline correctness, tokens by model and where tokens went, including cache reads and writes.
- Read the logs for what the agent wrongly believed before changing anything.
- Change one lever at a time: model, routing, effort, context, decomposition, tools, verification, caching, stopping.
- Repeat each change several times and log failures too.
- Set time, turn and spending caps for unattended runs.

Done when: The held-out task passes with cost below baseline across repeated runs, and the log gives motivation, result and expected transfer for every change.

### prove-production-ready (advanced)

Fixes: A working demo is called production-ready without evidence that it can be operated.

- Write each requirement as pass/fail with an evidence link.
- Define each quality measure as metric, data and operationalisation.
- Monitor availability, quality, cost and drift.
- Switch model versions without significant downtime, and rehearse rollback.
- Trace one past prediction to model version, pipeline version and training data.
- Break something deliberately; confirm detection, alert to a person, and recovery.
- Compare online quality with the offline estimate.

Done when: All items pass with linked evidence, including a traced prediction, a drill log, and availability measured over an agreed window of live traffic.

### build-agent-tools (practitioner)

Fixes: Models choose the wrong tool, misuse arguments, or cannot recover from errors.

- Put constraints in the schema and keep docstrings consistent with it.
- Make tools compose, and say where each ID comes from.
- Return only fields the agent needs.
- Return structured errors that say retry, wait or do not retry.
- Mark read-only tools; give irreversible ones dry_run or preview-then-commit.
- Use minimal scopes and handle token expiry without interactive prompts.

Done when: A transcript shows two tools chained on a real prompt, another shows recovery from a provoked failure, and a test passes through the MCP protocol.

## Best sources

- [CS146S assignments (Stanford, Fall 2026)](https://github.com/mihail911/modern-software-dev-assignments): Public assignments with rubrics for traces, MCP, skills, AGENTS.md, readiness and cost tuning. The most directly reusable source for the pack.
- [CMU Machine Learning in Production, Fall 2026 group project](https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/project.md): Binary specifications for deployment, monitoring, provenance, experiments and incident response.
- [CMU MLiP I4: Agent Security and Safety](https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/I4_agent_security.md): Clear test for telling a guarantee from a reliability improvement.
- [CMU 11-768 Assignment 1: Build an Agent Harness](https://raw.githubusercontent.com/cmu-agents/assignment-1/main/ASSIGNMENT.md): Detailed requirements for the loop, recoverable errors, skills, compaction and sandboxing.
- [Michigan EECS 498 Applied Agentic Software Engineering syllabus](https://eecs498-aase.github.io/syllabus.html): Explicit rubric weighting specs, design and defect-catching tests.
- [Stanford CS329Z logistics](https://cs329z.stanford.edu/logistics.html): Grading weights and an AI policy backed by oral checks and closed-book quizzes.

## Not found or not confirmed

- CS146S weekly lecture list, readings, guest speakers, overall grade weights and AI policy: the site's Syllabus and FAQ tabs did not come through for Fall 2026 or Fall 2025.
- CS329Z HW1 and HW2 handout contents: the PDFs were not readable by fetch, and pdftotext was blocked by the shell allowlist. Only the READMEs were read, so HW2's task-validity criteria are unknown.
- CMU 11-768 grading and later assignments from the official site, which returned only a title. A third-party post dated 2026-09-08 (https://www.heyuan110.com/posts/ai/2026-09-08-cmu-11-768-ai-agents-course/) gives A1 10%, A2 15%, A3 15%, lecture highlights 10%, project 50%; unconfirmed.
- A current Fall 2026 schedule in the CMU MLiP repo: schedule.md holds dates matching 2025, so it was not used. I did not open the Spring 2027 site.
- Any Full Stack Deep Learning course after the Spring 2023 LLM Bootcamp. The site does have a September 2026 multiplayer-AI manifesto, whose author discloses a commercial interest.
- Outcome data showing that any of these courses or assessment methods improves learning or productivity; none appeared in the material read, and I did not search the education literature.
- Dedicated coverage of professional certificates: one (UT Austin McCombs) appeared in search but was not opened.

# syllabi-llm-systems

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Current syllabi (2025-26) agree on a build-then-break-then-operate progression. For model building, Stanford CS336 goes basics, systems, scaling, data, alignment/RL. MIT 6.5940 covers compression through running an LLM on a laptop. CMU 11-711 runs from building LLaMa to an end-to-end system, baseline reproduction and a project. For agents, Princeton COS 597C spends weeks 1-6 mostly on evaluation before harness design, and Berkeley has students build the evaluator (green agent) before the competitor. For AI-assisted development, Stanford CS146S (Fall 2026) grades trace dissection, MCP server design, skill trigger tests, repo instruction files, and cost-tuned headless agents scored on a held-out incident. CMU 17-445 supplies the best production thresholds and an agent-security assignment separating probabilistic hardening from guarantees. The most reusable material is the rubrics: pass/fail specs, near-miss tests, budgeted pilots, manual inspection of 20-25 samples, failure drills and held-out grading. These numbers are teaching thresholds, not proven industry optima; I found no outcome evidence that these curricula work better than alternatives. CS336 bans AI implementation while CMU 17-445 encourages it, so a pack should separate learning mode from shipping mode.

## Findings

### 1. [strong] [not checked]

CS336 Spring 2026 sequences five assignments: Basics (tokenizer, Transformer, optimizer), Systems (profiling, FlashAttention2 in Triton, distributed training), Scaling, Data (Common Crawl), Alignment/Reasoning RL. Staff advise debugging correctness on CPU first, then using GPUs for full training or benchmarking.

- Rule: Prove correctness on CPU with toy inputs before renting a GPU. Profile before optimizing, and fit scaling behaviour before committing to a large run.
- Source: https://cs336.stanford.edu/ (Spring 2026)

### 2. [strong] [UNVERIFIABLE]

CS336 A3 gives 12 B200-hours of pilot budget to choose a config for a 48 B200-hour run (25% of the main run). Students must submit hyperparameters AND a predicted final validation loss. Queued runs reserve their full max runtime, and timeouts are charged in full.

**Unverifiable by fact-check, use this instead:** I fetched the PDF but could not extract its text: WebFetch returned binary and pdftotext is blocked by the shell allowlist. Only the outline was readable (Constructing Scaling Laws, Training API, /budget, /final_submission). This is a tooling limit, not evidence against the claim. Do not ship these numbers until the PDF is read.

- Rule: Before an expensive run, set a capped pilot budget, plan the sweep up front, vary model size at several fixed compute levels, take the best run at each, fit a power law, and write down the predicted loss. A large miss means the fit or setup is wrong. The 25% ratio is a course choice, not a universal optimum.
- Source: https://raw.githubusercontent.com/stanford-cs336/assignment3-scaling/main/cs336_assignment3_scaling.pdf (Spring 2026, v26.0.5)

### 3. [strong] [not checked]

CS336 A4 requires annotating 25 raw records before building anything, then checking 20 random examples for each of the language, PII, harmful-content and quality-rule filters, then reviewing 5 kept and 5 discarded documents before training.

- Rule: Do not set a classifier threshold from its docs. Hand-label about 20 random outputs, record errors, then choose it. Always inspect discarded data as well as kept data, and report the removal share per filter.
- Source: https://raw.githubusercontent.com/stanford-cs336/assignment4-data/main/cs336_assignment4_data.pdf (Spring 2026, v26.0.1)

### 4. [moderate] [UNVERIFIABLE]

A4's Gopher-derived rules drop documents with under 50 or over 100,000 words, mean word length outside 3-10 characters, more than 30% of lines ending in an ellipsis, or under 80% of words containing a letter. The supplied English set used a fastText English probability of at least 70%.

**Unverifiable by fact-check, use this instead:** Same PDF extraction limit. The outline confirms only that sections on quality rules and language identification exist. The thresholds were not checked.

- Rule: Use these as starting filters for English web text only. Re-validate on your own corpus; they can wrongly drop code, tables, short documents and other languages (that last caveat is my inference).
- Source: https://raw.githubusercontent.com/stanford-cs336/assignment4-data/main/cs336_assignment4_data.pdf (Spring 2026)

### 5. [strong] [not checked]

A4 fuzzy dedup normalizes text (lowercase, punctuation, whitespace, accents, NFD), computes MinHash signatures, uses LSH bands for candidates, then verifies true n-gram Jaccard before removal. With a fixed signature size, more bands raise recall and lower precision. Validation data may inform filters but must never be copied into training.

- Rule: Treat LSH matches as candidates, not duplicates. Verify similarity, keep one per cluster, and check train/validation overlap. Freeze model and training code when comparing datasets.
- Source: https://raw.githubusercontent.com/stanford-cs336/assignment4-data/main/cs336_assignment4_data.pdf (Spring 2026)

### 6. [strong] [CONFIRMED]

CS336 ships a CLAUDE.md in its assignment repos that puts agents in tutor mode: explain, ask guiding questions, suggest sanity checks and toy inputs; do not write Python or pseudocode, edit the repo or run bash.

- Rule: Give the pack an explicit learning mode: ask what was tried, propose a tiny test (e.g. a length-3 causal-mask check), and let the learner write the fix.
- Source: https://raw.githubusercontent.com/stanford-cs336/assignment1-basics/main/CLAUDE.md (2026 repo version)

### 7. [contested] [not checked]

Course AI policies conflict. CS336 and CMU 11-711 prohibit using LLMs directly to solve problems and discourage AI autocomplete. CMU 17-445 Fall 2026 strongly recommends AI for many tasks but holds students solely responsible for correctness and bans it in exams and live staff conversations.

- Rule: Choose by goal. If the goal is learning internals, disable generation. If it is shipping, allow it but require the developer to explain the result unaided.
- Source: https://github.com/mlip-cmu/f2026 (Fall 2026)

### 8. [strong] [not checked]

CS146S week 2 grades MCP servers on: limits encoded in schema types, shaped output instead of raw API JSON, structured errors separating retryable from permanent, docstrings stating where IDs come from, and brakes on writes (dry_run or preview/commit). It also requires a demonstrated failure and one test through the protocol.

- Rule: Reject a tool whose docstring contradicts its schema or that returns a traceback. Test through the MCP protocol, not only by calling the function. Never open a browser for auth during a tool call.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/HEAD/week2/assignment.md (Fall 2026)

### 9. [moderate] [not checked]

CS146S week 3 has students do a workflow by hand first, then write the skill, then test triggering with three should-fire prompts and one near-miss that should not. It warns that most skills fail by never firing.

- Rule: Ship a skill only after 3 positive and 1 near-miss trigger tests plus one full run on a real repo. A single fixed command should be an alias, not a skill.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/HEAD/week3/assignment.md (Fall 2026)

### 10. [moderate] [not checked]

CS146S week 4 asks for an AGENTS.md/CLAUDE.md of around a page with five areas: identity, architecture, exact commands, real conventions, and guardrails including tempting but wrong commands. It is then tested on two small agent tasks.

- Rule: Write only repo-specific facts, observe an agent use the file on two tasks, then make one evidence-based change.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/HEAD/week4/assignment.md (Fall 2026)

### 11. [strong] [CONFIRMED]

CS146S week 6 grades a headless agent setup on a held-out incident, 35 points correctness and 35 cost. Repair score multiplies incident-scenario pass rate by the pass rate on all other scenarios. Cost is computed from metered tokens, not the harness's own figure. Full cost credit is at $0.75 or less, zero at $1.50 or more, with a 10-minute limit and a $2.00 cap.

- Rule: Optimize correctness and cost together, meter tokens at a gateway, multiply in a regression score so a fix that breaks other behaviour fails, repeat runs to expose flakiness, and grade on an unseen task. The dollar values are specific to that assignment.
- Source: https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/HEAD/week6/assignment.md (Fall 2026)

### 12. [strong] [CORRECTED]

CMU 17-445 I4 separates probabilistic prompt-injection hardening from guarantees that must hold even if an attacker controls the LLM's output at any step. Prompt changes alone do not count as guarantees, and regex-style matching alone is insufficient. Examples: payments run exactly as the user confirmed, strict user isolation, verifiable record of actions.

**Corrected by fact-check, use this instead:** Correct in substance, but the two 'insufficient' rules belong to different parts. 'Changes to prompts are not going to be sufficient' applies to the guarantees; 'simple pattern matching (e.g., regular expression) is not sufficient' applies to the injection-hardening part. Guarantees belong in agent code, UI, tool interface or tool implementation.

- Rule: For each high-harm action, name the property and enforce it in tool code, authorization or UI. Assume the model output is hostile. Report latency and cost of any added guard model.
- Source: https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/I4_agent_security.md (Fall 2026)

### 13. [strong] [not checked]

CMU's group project requires traceability from a past prediction to model version, pipeline code and training data; online versus offline metric comparison; and a drill in which the team breaks something and shows detection, an alert reaching a person, and recovery. Baseline availability is at least 70%, with a bonus at 99%.

- Rule: Do not call a service production-ready until one past prediction has been traced end to end and one deliberate failure has been detected, alerted and recovered. Set your own availability target; 70% is a student floor.
- Source: https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/project.md (Fall 2026)

### 14. [strong] [not checked]

CMU grades LLM features pass/fail per specification: staff must be able to install and run from the README, no credentials anywhere in repo history, recap summaries link to source messages, and the student must explain the solution in person.

- Rule: Write done-criteria as binary checks another person can run: clean install from README, secret scan including history, source links, and an unaided explanation.
- Source: https://github.com/mlip-cmu/s2026/blob/main/assignments/I1_llm_features.md (Spring 2026)

### 15. [moderate] [not checked]

Princeton COS 597C (Fall 2026) leans on evaluation through week 6 (scoring, validating judges, number of runs, adversarial and long-horizon evaluation), then covers harness, context, self-improvement and delegation.

- Rule: Teach evaluation before agent architecture: validate the judge, decide repeat count, and read transcripts before claiming an improvement. Consider multiple agents last.
- Source: https://princeton-nlp.github.io/ai-agents/ (Fall 2026)

### 16. [moderate] [not checked]

The Berkeley-linked AgentX-AgentBeats competition had participants build evaluators (green agents: tasks, environment, scoring) in Phase 1, then competitors in Phase 2. Judging covered leaderboard score, generality, cost, code quality and innovation; hardcoded answers were banned and held-out tests were possible.

- Rule: Build the environment and scorer before the agent. Report cost beside score, and keep held-out tasks to detect benchmark-specific hacks.
- Source: https://rdi.berkeley.edu/agentx-agentbeats.html (Oct 2025-Jun 2026)

### 17. [moderate] [CONFIRMED]

Zhu et al. report that agentic benchmark flaws can misestimate performance by up to 100% in relative terms. Their examples include TAU-bench counting empty responses as successful and insufficient test cases in SWE-bench Verified.

- Rule: Run a do-nothing agent and a known-correct solution through every evaluator first. The former must fail and the latter must pass (this check is my operationalization). I read only the abstract page.
- Source: https://arxiv.org/abs/2507.02825 (2025-08-07 (v5))

### 18. [moderate] [CONFIRMED]

Cemri et al. say multi-agent performance gains on popular benchmarks are often minimal, and derive 14 failure modes in three groups: system design, inter-agent misalignment and task verification.

- Rule: Require a single-agent baseline at comparable cost before adding agents, and classify failures under those three groups. I read only the abstract page; the models studied are older.
- Source: https://arxiv.org/abs/2503.13657 (2025-10-26 (v3))

## Failure modes

- Renting GPUs before correctness is shown on CPU with toy inputs
- Spending the pilot budget without a sweep plan, or extrapolating without recording a predicted loss
- Treating a passing sanity test as proof a classifier is accurate; CS336 explicitly warns against this for its NSFW and toxicity tests
- Inspecting only kept data and never what the filters removed
- Changing model or training code while comparing datasets, so the data effect is confounded
- Copying validation data into training
- Skill never fires because its description lacks phrases users would type
- Tool docstring and schema disagree, causing validation errors the agent cannot explain
- Raw tracebacks returned to agents instead of structured retryable or permanent errors
- Claiming security from prompt edits or regex filters alone
- Tuning an agent to the visible ticket and failing on the held-out one
- Fixing the reported incident while breaking other scenarios
- Trusting harness-reported cost instead of metered tokens
- Evaluator that rewards an empty or do-nothing response
- Adding agents without a single-agent baseline
- Dashboard exists but no deliberate failure has shown that an alert reaches a person
- Using AI to complete exercises whose purpose is to learn the internals

## Skill ideas

### eval-before-agent (practitioner)

Fixes: Agents get built and tuned against a scorer that is broken, gameable or too noisy to trust.

- Define tasks, environment and scoring before writing the agent
- Run a do-nothing agent and a known-correct solution through the scorer
- Hand-label a sample and compare any LLM judge with it
- Repeat runs and report spread, not a single score
- Multiply target success by pass rate on unrelated scenarios to penalize regressions
- Report metered token cost beside the score
- Keep a held-out set the agent and prompts never see
- Read failed and passed transcripts before changing the design
- Require a single-agent baseline before adding agents

Done when: The do-nothing agent fails, the known-correct solution passes, judge agreement is recorded, results show repeated runs with cost, and the final score comes from held-out tasks.

### agent-guarantees (advanced)

Fixes: Prompt wording or guard models are mistaken for enforcement against prompt injection and unsafe actions.

- List attacker capabilities, including indirect injection through stored data
- Write each safety or security property as a testable statement
- Capture a violation log for each property before fixing it
- Label each defense probabilistic or guaranteed
- Enforce guarantees in tool code, authorization or UI, assuming the attacker controls model output
- Bind execution to exactly what the user confirmed
- Give users an independent record of what was done
- Measure latency and cost of probabilistic guards on at least 2 interactions

Done when: Each high-harm property has a prior violation log, an enforcement point outside the prompt, and a test that still passes with adversarial model output substituted.

### data-filter-audit (practitioner)

Fixes: Data pipelines silently drop good data, keep junk or leak evaluation data.

- Annotate 25 raw records before writing filters
- Build one filter at a time and hand-check 20 random outputs for each
- Choose thresholds from observed errors
- Normalize text, use MinHash and LSH for candidates, then verify true similarity before removing
- Log the share of documents removed by each filter
- Review 5 random kept and 5 random discarded documents, then iterate
- Check that no validation data entered training
- Freeze model and training code when comparing datasets

Done when: There is a per-filter removal table, recorded manual checks, justified thresholds, a kept and discarded review, and a passing train/validation overlap check.

### budgeted-pilot (expert)

Fixes: Large training or agent-tuning spend is committed on guesswork.

- Prove correctness on CPU or a tiny case
- Set a hard pilot cap; CS336 uses 25% of the main run as one example
- Write the experiment plan before the first run
- Set timeouts, since a timed-out run still costs its full reservation in CS336's setup
- For training, vary model size at several fixed compute levels and fit a power law through the best runs
- Record a predicted result before the main run
- Compare prediction with outcome and explain any miss

Done when: The pilot stayed under its cap, the fit is plotted with its data points, and a prediction dated before the main run is compared with the actual result.

## Best sources

- [Stanford CS336, Language Modeling from Scratch (Spring 2026)](https://cs336.stanford.edu/): Clearest from-scratch sequence, with public handouts and compute advice
- [CS336 Assignment 4: Data](https://raw.githubusercontent.com/stanford-cs336/assignment4-data/main/cs336_assignment4_data.pdf): Concrete filters, thresholds and manual audit steps; read in full
- [CS336 Assignment 3: Scaling](https://raw.githubusercontent.com/stanford-cs336/assignment3-scaling/main/cs336_assignment3_scaling.pdf): Budgeted pilot method with a recorded prediction; read in full
- [Stanford CS146S week 6: Agent Cost-Optimization (Fall 2026)](https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/HEAD/week6/assignment.md): Held-out, metered evaluation of a headless coding agent
- [CMU 17-445 I4: Agent Security (Fall 2026)](https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/I4_agent_security.md): Separates hardening from guarantees with a gradeable threat model
- [CMU 17-445 group project (Fall 2026)](https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/project.md): Production milestones covering monitoring, provenance, drills and feedback loops
- [Princeton COS 597C AI Agents (Fall 2026)](https://princeton-nlp.github.io/ai-agents/): Evaluation-first agent sequence with current readings
- [Stanford CS329A Self-Improving AI Agents (Autumn 2025)](https://cs329a.stanford.edu/index.html): Test-time compute, verification, tool use and long-horizon topics
- [MIT 6.5940 (Fall 2026)](https://hanlab.mit.edu/courses/2026-fall-65940): Efficiency labs: pruning, NAS, quantization, LLM on a laptop
- [CMU 11-711 Advanced NLP (Spring 2026)](https://cmu-l3.github.io/anlp-spring2026/): Build LLaMa, build a system, reproduce a baseline, then do a project

## Not found or not confirmed

- CS336 A1, A2 and A5 body text: I saw only their outlines, so debugging tips, benchmarking details, loss targets and RL hyperparameters are not reported
- CMU 11-766 homework text (PDF unreadable through the fetch tool)
- Official 2026 page for CMU 11-868; only the Spring 2025 syllabus deadlines were opened
- A 2026 offering of CS329A; the official page still shows Autumn 2025
- Any CS329S offering after the one I opened (dates imply winter 2022); I did not search for it specifically, and it predates LLM-centred practice
- CS146S assignments after week 6 (weeks 7-10 returned 404) and an official grading breakdown; one blog says 50% project and 30% open source contributions
- A Toronto course on LLM systems in 2026; search snippets showed only a Winter 2025 Large Models seminar
- ETH assignment contents; the page gives one theoretical and two practical assignments and a 50% exam
- A full official Berkeley agent-course syllabus for 2026
- Controlled evidence that any of these curricula or rubrics improve outcomes
- Independent validation of the Factory agent-readiness framework used in CS146S week 5; it is a vendor's own product

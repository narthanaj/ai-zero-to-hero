# ai-productivity-evidence

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

AI coding tools probably speed developers up in 2026, but the size is poorly measured. METR's early-2025 RCT found tasks took 19% longer. Its late-2025 follow-up leans towards speedup, but both intervals include zero and selection bias is heavy. Microsoft's quasi-experimental CLI-agent study found 24% more merged PRs.

The more consistent evidence concerns costs:
- Static-analysis warnings and complexity rise persistently after adoption, while velocity gains in the Cursor study lasted two months.
- Passing tests is not mergeability: about half of grader-passing agent patches would be rejected after noise adjustment.
- Passing tests is not security: in an October 2026 benchmark, six frontier agents were functional on 74-91% of tasks but functional and secure on only 16-25%.
- Skill studies show lower comprehension after passive delegation.

One RCT is a counterweight: it found no significant downstream maintainability difference.

Self-reports are unreliable; METR found a gap of about 40 points. I found no DORA 2026 annual report, only the 2025 survey and a 2026 ROI model. Several results rest on abstracts only, and page text was read through a summarising fetch tool, so check figures before quoting them.

## Findings

### 1. [strong] [CONFIRMED]

METR early-2025 RCT (16 experienced open-source developers, 246 tasks, mainly Cursor Pro with Claude 3.5/3.7 Sonnet): tasks took 19% longer with AI (CI +2% to +39%, as restated in METR's 2026 post). Developers forecast 24% faster and afterwards believed they had been 20% faster. Limits: small sample, mature familiar repos, early-2025 tools.

- Rule: Never use felt speed as evidence. Record an estimate before the task and the actual time after, and compare. Do not quote '19% slower' as a current fact.
- Source: https://arxiv.org/abs/2507.09089 (2025-07)

### 2. [moderate] [CONFIRMED]

METR late-2025 follow-up (57 developers, 143 repos, 800+ tasks): change in task time was -18% (CI -38% to +9%) for 10 returning developers and -4% (CI -15% to +9%) for 47 recruits. Negative means faster. 30-50% of developers withheld tasks they did not want to do without AI. METR thinks speedup is likely larger than estimated, but calls the data only very weak evidence for the size of the increase.

- Rule: State the 2026 speed effect as 'probably positive, size unknown'. Check the sign convention: some secondary articles misread -18% as a slowdown.
- Source: https://metr.org/blog/2026-02-24-uplift-update/ (2026-02-24)

### 3. [weak] [not checked]

METR survey of 349 technical workers (Feb-Apr 2026): median self-reported speed gain was 3x, but value gain only 1.4-2x. Convenience sample with about 2% response from emailed invitees. METR notes that its earlier study found a 40-point average overestimate.

- Rule: Track the value of finished work separately from speed. Discount tasks done only because AI made them cheap.
- Source: https://metr.org/blog/2026-05-11-ai-usage-survey/ (2026-05-11)

### 4. [weak] [not checked]

METR analysis of 5,305 Claude Code transcripts from 7 staff (Jan 2026) gave time-savings factors of about 1.5x to 13x, described as a soft upper bound with real gains substantially lower. The top user averaged at least 2.32 concurrent main agents versus 1.05-1.52 for others. Association only.

- Rule: Treat transcript-derived time saved as a ceiling. Add parallel agents only when tasks are independent and planned up front, and judge by accepted output.
- Source: https://metr.substack.com/p/2026-02-17-exploratory-transcript-analysis-for-estimating-time-savings-from-coding-agents (2026-02-17)

### 5. [strong] [CONFIRMED]

Three pooled field RCTs (Microsoft, Accenture, a Fortune 100 firm; 4,867 developers) of code-completion assistance: +26.08% completed tasks (SE 10.3%) for users of the tool. Less experienced developers adopted more and gained more. The authors call each experiment noisy. Outcome is task count, not quality, and predates agentic tools.

- Rule: Do not transfer this figure to agents or senior engineers. Quote the standard error with it.
- Source: https://www.microsoft.com/en-us/research/publication/the-effects-of-generative-ai-on-high-skilled-work-evidence-from-three-field-experiments-with-software-developers/ (2026 journal version (experiments earlier))

### 6. [moderate] [CONFIRMED]

Microsoft's early-2026 CLI-agent rollout: early adopters merged 24.0% more PRs than a synthetic control (95% interval +14.5% to +33.7%; Feb +29.4%, Mar-Apr +20.0%). Placebo test was -1.1%. Limits: self-selected adopters, one company, about 16 weeks, authors employed by the vendor, merged PRs may miss quality costs.

- Rule: Pair any PR-throughput metric with a quality metric such as rework, reverts or escaped defects. Compare against a pre-period and non-adopters.
- Source: https://arxiv.org/html/2607.01418 (2026-07-01)

### 7. [moderate] [CORRECTED]

Cursor adoption study (difference-in-differences; 806 adopting repos and 1,380 controls): lines added rose 281.3% in month 1 and 48.4% in month 2, then were no longer significant. Static-analysis warnings rose 29.7% and complexity 40.7%, persistently. Duplication was not significant. Usage intensity is unknown and controls may also use AI.

**Corrected by fact-check, use this instead:** The claim mixes two versions. Current v3: 806 adopters, 1,380 controls, warnings +30.3%, complexity +41.6%. The cited v2: 807 adopters, +29.7% and +40.7%. Line-count figures match in both. Use the v3 figures and link. Both versions also cite about 25% for complexity in their discussion, an internal inconsistency.

- Rule: Evaluate an AI rollout after month 3, not in the first weeks. Snapshot complexity and warnings before adoption and trigger refactoring when they climb.
- Source: https://arxiv.org/html/2511.04427v2 (2025-11)

### 8. [moderate] [not checked]

Coding agents in open-source repos: agent-first repos (401 treated) saw commits +36%, lines +77%, warnings +18% and complexity +35%. Repos already using AI IDEs (117 treated) saw no significant velocity gain (+3% commits) but complexity +43%. The second group is small, and some pre-trends were 'concerning'.

- Rule: Do not assume moving from an AI IDE to agents adds throughput. Measure the marginal gain and watch complexity regardless.
- Source: https://arxiv.org/html/2601.13597v2 (2026-01)

### 9. [weak] [not checked]

Agent-first repos with committed AI configuration had smaller quality costs than unconfigured ones: complexity +26.7% vs +52.7%, warnings +14.0% vs +24.1%. The authors call this hypothesis-generating: only 3.8% of the configured repos had the configuration before adoption, and engineering discipline may explain the gap.

- Rule: Commit rules, architecture notes and coding standards, but do not claim they cause better quality. Verify on your own repo.
- Source: https://arxiv.org/html/2608.25241v2 (2026-08)

### 10. [moderate] [not checked]

Repository context files, Python tasks: LLM-generated files did not improve success (-0.5%, p=0.87; -2%, p=0.37) and raised cost 20-23%. Developer-written files gave +2.4% (p=0.21) at up to 19% more cost, but beat LLM-written ones (p=0.038). Codebase overviews did not meaningfully speed finding files. CTXbench has only 138 tasks.

- Rule: Do not commit an unedited auto-generated AGENTS.md or CLAUDE.md. Keep only what is not discoverable elsewhere, such as unusual conventions and non-functional requirements; drop directory tours.
- Source: https://arxiv.org/html/2602.11988v3 (2026 (v1 February))

### 11. [moderate] [not checked]

Maintainers reviewed 296 agent patches: about half of those passing the SWE-bench Verified grader would not be merged after noise adjustment (gap 24.2 points, SE 2.7). Human reference patches got only 68%. Rejection reasons were code quality, breaking other code and core functionality. One attempt with no revision, 3 repos, no model newer than Claude 4.5 Sonnet.

- Rule: Green tests are necessary, not sufficient. Before calling work done, review separately for core behaviour, breakage elsewhere, and repo-standard fit and verbosity.
- Source: https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/ (2026-03-10)

### 12. [contested] [not checked]

Echoes of AI (Borg et al.; two phases): in the RCT phase, developers evolving AI-assisted code without AI showed no significant difference in completion time or code quality. Phase 1 (observational) showed a 30.7% median time reduction with AI. Bloat and cognitive debt are left as unresolved risks. This tempers the repository studies.

- Rule: Do not assert that AI-written code is inherently unmaintainable. Judge the actual diff and watch cumulative volume and complexity.
- Source: https://arxiv.org/abs/2507.00788 (2025-07)

### 13. [moderate] [not checked]

October 2026 benchmark (450 tasks, six frontier agents, specifications that never mention security): 73.6-91.3% functional but only 16.4-25.1% functional and secure. Abstract only read; a new preprint.

- Rule: Never infer security from passing functional tests, even with a frontier model. Write explicit negative and abuse-case tests for each trust boundary.
- Source: https://arxiv.org/abs/2610.14766 (2026-10-10)

### 14. [moderate] [CORRECTED]

SusVibes (186 Python tasks): Claude 4 Sonnet on SWE-agent reached 57.0% functional but 11.8% functional and secure. Compared with a generic security reminder, naming the exact weakness raised secure passes only to 15.1%, and self-selected weaknesses to 14.5% while functional passes fell to 50.0%. Mitigations were tested on one agent-model pair.

**Corrected by fact-check, use this instead:** Numbers confirmed, but the first sentence should say that 57.0%/11.8% is itself the result with the generic security reminder, not an unprompted baseline. Naming the exact weakness also lowered functional passes slightly, to 55.4%.

- Rule: Do not rely on 'write secure code' prompting. Put enforcement outside the prompt with security tests, scanners and human review, then rerun functional tests after security fixes.
- Source: https://arxiv.org/html/2512.03262v3 (2025-12 (v3 read))

### 15. [moderate] [CONFIRMED]

Veracode's rounds: average security pass rate 56% in July 2026 (100+ models) and 62% in October 2026, with near-100% syntax correctness. Java 31% vs Python 64%. By weakness in July: SQL injection 83%, XSS 15%, log injection 12%. The vendor sells security testing, and the page does not explain how averages are weighted.

- Rule: Target review effort: output encoding and log injection deserve explicit checks, more than SQL parameterisation, and Java deserves extra scrutiny.
- Source: https://www.veracode.com/blog/2026-security-year-in-review/ (2026)

### 16. [moderate] [CONFIRMED]

Anthropic RCT (52 mostly junior engineers learning the Trio library): quiz scores 50% with AI vs 67% without (d=0.738, p=0.01), with no significant time saving (p=0.391). Debugging showed the widest gap. Patterns (non-causal, n=2-7 each): generate-then-understand 86%, conceptual questions 65%, full delegation 39%, iterative AI debugging 24%.

- Rule: When the goal is learning, ask conceptual questions or generate then explain. Do not hand debugging to the agent. Finish with an unaided check.
- Source: https://www.anthropic.com/research/AI-assistance-coding-skills (2026-01-29)

### 17. [moderate] [not checked]

Three-arm experiment (N=78 novices): with AI removed, 77% of unrestricted users failed a 30-minute maintenance task vs 39% of those who had to explain code to an LLM judge before integrating it. Initial output did not differ significantly between the AI arms (p=.64). Abstract only read; no significance test for the failure gap or manual-arm failure rate is given there.

- Rule: In teaching mode, gate integration on the learner explaining the code in their own words.
- Source: https://arxiv.org/abs/2602.20206 (2026-02)

### 18. [weak] [not checked]

A 54-student preprint comparing a direct-editing agent with a chatbot found agents helped finish the first task but lowered comprehension and readiness for an unaided extension task. Copy-pasted prompts and auto-accepted edits were linked with lower comprehension. The abstract gives no effect sizes.

- Rule: Turn off auto-accept while learning. Test understanding with a small unaided extension.
- Source: https://arxiv.org/abs/2607.26375 (2026-07)

### 19. [moderate] [CONFIRMED]

DORA 2025 (nearly 5,000 respondents): AI adoption relates positively to delivery throughput (a reversal from 2024) and still negatively to stability. DORA describes AI as an amplifier of existing strengths and weaknesses. 90% use AI, over 80% perceive gains, 30% report little or no trust in AI code. Cross-sectional survey, so correlation only.

- Rule: Before increasing agent volume, confirm automated tests, version-control discipline and fast feedback. Track instability alongside throughput.
- Source: https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report (2025-09-24)

### 20. [weak] [not checked]

DORA's 2026 ROI report is a financial model, not a new survey. Per a secondary write-up, defaults assume a 15% productivity dip for 3 months and a change failure rate rising from 5% to 6%. The report calls its calculations a high-uncertainty estimate. The primary PDF is gated and was not read.

- Rule: Budget for an adoption dip, but replace the defaults with your own numbers. Never cite them as measured effects.
- Source: https://zenn.dev/inspector/articles/dora-roi-of-ai-2026-yomitoki?locale=en (2026)

## Failure modes

- Perception gap: developers felt 20% faster while measured 19% slower (METR, early 2025).
- Outdated or sign-flipped citation: quoting the 19% slowdown as current, or reading METR's -18% task time as a slowdown.
- Honeymoon measurement: judging adoption in months 1-2, when Cursor velocity gains later faded but complexity persisted.
- Green-tests fallacy: about half of grader-passing agent patches would not be merged after noise adjustment.
- Functional-but-insecure output: 74-91% functional vs 16-25% functional and secure in an October 2026 benchmark.
- Security by prompt: reminders and named weaknesses moved secure passes by only about 3 points in one test, sometimes breaking function.
- Iterative AI debugging: the lowest quiz score (24%) and slowest time (31 min) of the usage patterns, though n=4.
- Auto-generated context files that duplicate existing docs, raising cost 20-23% with no success gain.
- Reviewer overload: DORA's qualitative analysis reports time saved in drafting being spent on verification and shifted to reviewers.
- PR-count targets: merged PRs favour small frequent changes and may miss quality costs.
- Unattributed or misdated statistics: many posts titled 'DORA 2026' actually report 2025 survey findings.

## Skill ideas

### measure-ai-impact (expert)

Fixes: Teams claim AI speedups from feelings, PR counts or first-month data.

- Capture a baseline before the change: task time, rework or revert rate, change failure rate, static-analysis warnings and complexity.
- Write down the expected effect and an estimate per task before starting.
- Randomise tasks between AI and no-AI if feasible. Otherwise compare with a pre-period and non-adopters.
- Log tasks withheld from the no-AI arm, since that selection biased METR's follow-up.
- For parallel agents, measure accepted outcomes per period, not per-task elapsed time.
- Always report throughput with at least one quality metric, and give an interval or say the sample is too small.
- Re-measure after month 3 before drawing a conclusion (a judgement based on the Cursor result, not a tested threshold).

Done when: A report exists with baseline, comparison group, effect with uncertainty, one speed and one quality metric, a post-month-3 reading, and stated limitations.

### merge-readiness-review (practitioner)

Fixes: Agent work is declared done because tests pass, although maintainers would reject it or it is insecure.

- Run tests and static analysis, and compare warnings and complexity with the base branch.
- Check core behaviour: reproduce the original issue and show it is fixed.
- Check breakage elsewhere: list callers and dependents of every changed interface.
- Check repo fit: remove verbosity, needless abstraction and stray debugging files.
- For each trust boundary touched, add a negative or abuse-case test. Explicitly check output encoding and log injection.
- After any security fix, rerun the functional tests.
- Report each axis separately; do not collapse them into one pass.

Done when: Each axis (function, breakage, repo fit, security) has recorded evidence, no unexplained rise in warnings or complexity remains, and every touched trust boundary has a negative test.

### learn-while-shipping (foundation)

Fixes: Developers finish tasks with AI but cannot explain, debug or extend the result.

- Ask at the start whether the goal is delivery or learning. Apply the gates only for learning or code the developer must own.
- Have the learner state a hypothesis before offering a debugging fix.
- Prefer conceptual questions, or generate then explain. Avoid full delegation and auto-accept.
- Before integration, have the learner explain the code in their own words; probe gaps and retry.
- End with a small extension or bug fix done without AI.

Done when: The learner has explained the change correctly and completed one unaided extension or fix.

### lean-agent-context (practitioner)

Fixes: Generated or bloated instruction files raise cost without improving results.

- Do not commit unedited generated context files.
- Delete anything already in the README or discoverable from code, including directory overviews.
- Keep unusual conventions, non-functional requirements and required commands.
- Remember that agents follow instructions, so each extra instruction adds steps and cost.
- Run a few representative tasks with and without the file, repeating runs, and compare success and cost.

Done when: Every line states something not discoverable elsewhere, and a with/without comparison on representative tasks is recorded.

## Best sources

- [METR: We are Changing our Developer Productivity Experiment Design](https://metr.org/blog/2026-02-24-uplift-update/): Best current statement of what is and is not known about speedup, including selection bias.
- [METR: Many SWE-bench-Passing PRs Would Not Be Merged into Main](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/): Direct evidence that passing tests differs from mergeable work, with a human baseline.
- [Does AI-Assisted Coding Deliver? Cursor difference-in-differences study](https://arxiv.org/html/2511.04427v2): Matched-control evidence of transient velocity and persistent complexity.
- [Microsoft CLI coding agent rollout study](https://arxiv.org/html/2607.01418): Large 2026 agent-era throughput estimate with a synthetic control and placebo test.
- [Anthropic: AI assistance and coding skills](https://www.anthropic.com/research/AI-assistance-coding-skills): Randomised skill-formation evidence with usage patterns that translate into teaching rules.
- [Evaluating AGENTS.md](https://arxiv.org/html/2602.11988v3): Controlled evidence on what context files cost and when they help.
- [Is Vibe Coding Safe? (SusVibes)](https://arxiv.org/html/2512.03262v3): Separates functional from secure success and tests prompt-based mitigations.
- [Announcing the 2025 DORA Report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report): First-party summary of the latest DORA annual survey I could confirm.

## Not found or not confirmed

- A DORA 2026 annual survey report: not listed on dora.dev/research or dora.dev/insights when checked. That does not prove none exists.
- Results from METR's redesigned productivity experiment: none surfaced.
- A new 2026 RCT measuring autonomous coding agents' effect on professional developers' speed: none surfaced.
- The DORA ROI report itself: the landing page is gated, so its figures come from one secondary article.
- Faros AI 2026 report: the PDF could not be read by the fetch tool, and local text extraction (pdftotext) was blocked by the shell allowlist, so I did not extract it. Search summaries quote large rises in churn, review time and incidents; these are unverified vendor data and excluded from findings.
- GitClear 2026 'Maintainability Gap': the primary report did not surface. Secondary coverage reports duplication +81% and conflicting refactoring declines (70% vs 82%), so it is excluded from findings.
- Effect sizes for arXiv 2607.26375, per-model results for arXiv 2610.14766, the full design of arXiv 2602.20206, and Phase 2 statistics for Echoes of AI: only abstracts were read.
- Per-company and seniority estimates for the three-company Copilot trials: not on the primary page opened.
- Long-term (months to years) skill-retention evidence: none found.

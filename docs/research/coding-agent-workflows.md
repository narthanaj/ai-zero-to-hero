# coding-agent-workflows

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Vendor guidance converges on five habits. State goal, context, constraints and done-when; plan only ambiguous or multi-step work; give the agent a pass/fail check; isolate parallel work in worktrees; use a fresh-context reviewer.

Independent evidence is cooler than the marketing. Context files show no significant gain in task success while raising cost by about 20%. A study of 88,052 PRs found no defect reduction from spec artifacts, though it did not test SDD tools. Two cooperating agents averaged 30% lower success than one agent doing both tasks. METR's late-2025 speedup estimates include zero and are biased by selection.

Long autonomous runs work when a near-perfect verifier, durable on-disk state and independent, separately failing work units exist. The evidence is vendor case studies, mostly greenfield.

Much 2024-25 advice is now obsolete according to Anthropic's current docs: emphasis in capitals, "think hard", architecture overviews in CLAUDE.md, and aggressive context hoarding. Skills should therefore teach decision rules, enforcement and evidence, and re-test the harness with each new model.

Most pages were read through an extraction tool, so check wording before quoting. Only the Claude Code best-practices page was read in full.

## Findings

### 1. [strong] [CORRECTED]

Anthropic separates non-deterministic instructions (prompt, CLAUDE.md, skills) from deterministic ones (command hooks, deny rules, sandbox, CI). Repeatedly adding emphasis to an ignored line signals that it belongs in a hook. Prompt and agent hooks are not deterministic, because a model decides.

**Corrected by fact-check, use this instead:** Nearly all as worded. Two refinements: (1) the page lists the sandbox as deterministic only in strict mode; by default Claude can ask to retry a blocked command outside it. (2) Enforcing hook types are command, http and mcp_tool, not command only. The page also gives a second reason for an ignored line: the file may be too long, in which case shorten it.

- Rule: Zero-exception rule: use a command hook or deny rule, with onFailure "block" on PreToolUse hooks. Rule with exceptions: use CLAUDE.md or a skill. Keep the enforced set small; around forty hooks and rules means most are preferences.
- Source: https://code.claude.com/docs/en/best-practices (living doc, read 2026-12-26)

### 2. [moderate] [CORRECTED]

Context files did not significantly change task success versus no file: LLM-generated -0.5% (p=0.87) and -2% (p=0.37); developer-written +2.4% (p=0.21). Cost rose significantly, by 20-23% for LLM-generated files and up to 19% for developer-written ones. Developer files beat generated ones (p=0.038). Repository overviews did not meaningfully speed up finding files. Python only, one sample per task.

**Corrected by fact-check, use this instead:** All success figures, p-values, Python-only and single-sample details are confirmed. Fix the cost wording: the paper's text says 'at most 19%' for developer files, but its Table 2 shows GPT-5.2 going from $0.38 to $0.54 (about 42%); 19% matches the average across models. Say 'about 19% on average'. The file-finding result compares runs with and without whole context files, not overviews in isolation.

- Rule: Do not commit raw /init output. Keep only exact commands, misleading spots, off-repo decisions and anything corrected twice. Delete architecture and layout overviews.
- Source: https://arxiv.org/html/2602.11988v3 (2026-02, v3 read)

### 3. [weak] [not checked]

A second ablation (17 tasks, 288 evaluated runs, Claude Code and Codex) also found no correctness difference between no context, always-on AGENTS.md and selective retrieval. It is underpowered: the minimum detectable effect exceeds 30 percentage points.

- Rule: Treat context files as unproven for correctness. Measure your own on real tasks, and do not claim an accuracy gain from a handful of runs; the authors estimate 120-200 tasks to detect 10pp.
- Source: https://arxiv.org/html/2607.27250v1 (2026-07)

### 4. [moderate] [CORRECTED]

Anthropic's test for writing something down: could the agent find it in the code, and would it actually look? If both are yes, omit it. /init output mostly needs lines removed, with under 200 lines recommended. Codex and Cursor guidance agrees: add rules only after repeated mistakes.

**Corrected by fact-check, use this instead:** The Anthropic parts are confirmed (two-question test, 'mostly removing lines', under 200 lines via the memory guide). The sentence about Codex and Cursor is not supported by the cited page and was not checked here; cite those guides separately.

- Rule: Apply the two-question test to every line. Move path-specific rules to .claude/rules with a paths filter, and procedures to skills.
- Source: https://code.claude.com/docs/en/best-practices (living doc, read 2026-12-26)

### 5. [moderate] [not checked]

OpenAI's Codex guide recommends four prompt elements: Goal, Context, Constraints and Done when. Its listed mistakes include skipping planning on complex tasks, running live tasks on the same files without worktrees, scheduling a task before it is reliable manually, and using one chat for a whole project.

- Rule: Refuse to start non-trivial work without a checkable Done-when. Prove a workflow manually, then make it a skill, then schedule it.
- Source: https://learn.chatgpt.com/guides/best-practices (living doc, read 2026-12-26)

### 6. [strong] [CORRECTED]

Anthropic says an agent without a runnable check stops when work looks done. Strictness escalates from prompt, to /goal, to a Stop hook (exit code 2), to a fresh-context reviewer. Claude Code overrides a Stop hook after eight consecutive blocks with no tool call between them.

**Corrected by fact-check, use this instead:** The page lists the four options in that order, but the harness-enforced one is the Stop hook; the fresh-context reviewer (/code-review) is an independent model judgement, not a stricter gate. Eight blocks in a row with no tool call between them is confirmed; the cap can be raised with CLAUDE_CODE_STOP_HOOK_BLOCK_CAP.

- Rule: Find or build the pass/fail check before implementing. Require the command and its output as evidence, never a bare "tests pass". Do not treat a Stop hook as an absolute gate; keep CI and branch protection.
- Source: https://code.claude.com/docs/en/best-practices (living doc, read 2026-12-26)

### 7. [moderate] [CONFIRMED]

Anthropic advises that after two failed corrections, clearing and writing one better prompt beats a third correction. Checkpoints do not restore files that only a Bash command touched.

- Rule: At two failed corrections, stop, summarise what was learned, start fresh with a revised prompt. Commit before risky shell steps; do not rely on rewind.
- Source: https://code.claude.com/docs/en/best-practices (living doc, read 2026-12-26)

### 8. [moderate] [not checked]

Cursor advises planning before coding but skipping detailed plans for small or familiar work. When output misses, revert, refine the plan and rerun. For TDD: write tests, confirm they fail, commit them, then implement without modifying them.

- Rule: Commit failing tests separately before implementation, so any later test edit is visible in the diff. Fix the plan rather than stacking patches on a wrong build.
- Source: https://cursor.com/blog/agent-best-practices (2026-01-09)

### 9. [contested] [CONFIRMED]

Across 88,052 PRs in 119 repositories, spec artifacts did not reduce defects (matched -0.6pp, p=0.133) and within-author rework was slightly higher (+1.2pp, p=0.001). Artifacts were mostly issue and ticket links, not SDD tool output, so SDD tools remain untested by this study.

- Rule: Do not promise that specs reduce defects. Use a spec to resolve ambiguity and give a reviewer a target, and still require executable checks.
- Source: https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ESEM.2026.84 (2026-10-05)

### 10. [moderate] [not checked]

In 257 OpenSpec repositories, an LLM jury flagged 10.1% of spec scenarios as contradicted by later test edits, and 7.7% by code at cutoff. Manual checks confirmed only 61% and 53% of flags. About 70% of tracked contradicted pairs were unchanged at cutoff.

- Rule: Choose the spec's lifespan up front: delete or archive it after merge, or link scenarios to tests and update them in the same commit. The authors recommend the latter but did not test it.
- Source: https://arxiv.org/html/2612.40537 (2026-12)

### 11. [weak] [not checked]

In Böckeler's hands-on trial, Kiro turned a small bug into 4 user stories with 16 acceptance criteria. Spec-kit's files were repetitive to review, and agents still ignored or over-applied instructions. One practitioner's trial from September 2025; the tools have since changed.

- Rule: Size the ceremony to the task: no spec for a small bug, a one-page spec for ambiguous features. If the spec takes longer to review than the diff would, cut it.
- Source: https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (2025-10-15)

### 12. [moderate] [not checked]

Anthropic's long-run harness addressed one-shotting, premature victory and untested completion. It used an init script, a progress file, git history and a JSON feature list with every item initially failing. Agents worked one feature at a time and could change only the passes field. JSON was chosen because the model was less likely to overwrite it than Markdown.

- Rule: For multi-session work, create init script, progress log and JSON feature list. Start each session by reading state and running a smoke test; end with a commit and progress update.
- Source: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents (2025-11-26)

### 13. [moderate] [CONFIRMED]

Anthropic found that tuning a separate sceptical evaluator is more tractable than making a generator self-critical, though Claude was a poor QA agent out of the box. One game prompt took 20 minutes and $9 solo versus 6 hours and $200 with the full harness. Opus 4.6 made the sprint construct removable, and an evaluator is overhead for tasks the model does reliably alone.

- Rule: Add an evaluator only when the task exceeds reliable solo ability. Agree testable done criteria before code, calibrate the evaluator against human judgement, and retest each harness part on every model upgrade.
- Source: https://www.anthropic.com/engineering/harness-design-long-running-apps (2026-03-24)

### 14. [moderate] [CONFIRMED]

In Anthropic's C compiler project (16 agents, nearly 2,000 sessions, just under $20,000), many independent failing tests parallelised well. A single Linux kernel build did not, because all agents hit the same bug and overwrote each other's fixes, until a GCC oracle split the failure. The author says the verifier must be nearly perfect.

- Rule: Parallelise only when failures are separable; otherwise build an oracle or bisection harness first. Print short output, log detail to greppable files, and offer a sampled fast test mode.
- Source: https://www.anthropic.com/engineering/building-c-compiler (2026-02-05)

### 15. [moderate] [CONFIRMED]

CooperBench (over 600 tasks) reports agents averaging 30% lower success when two cooperate than when one does both tasks. Causes were poor messages, broken commitments and wrong expectations of partners.

- Rule: Default to one agent for coupled features. Split only at a frozen interface with separate file ownership, and do not rely on agent chat for coordination.
- Source: https://arxiv.org/abs/2601.13295 (2026-01)

### 16. [contested] [not checked]

Cursor found that equal-status agents using shared locks fell from twenty to the effective throughput of two or three, and an integrator role created more bottlenecks than it solved. Planners, independent workers and a judge with fresh starts worked better. Vendor case study without controlled comparison.

- Rule: Use planner-to-worker hierarchy with non-communicating workers. Avoid shared mutable task files with long-held locks. This conflicts with Anthropic's compiler project, where per-task lock files worked at 16 agents, so test at your scale.
- Source: https://cursor.com/blog/scaling-agents (2026-01-14)

### 17. [moderate] [CORRECTED]

Replayed co-active agent PR pairs conflicted textually 19.8% of the time for the same agent and 41.7% across agents. A later study found that 47.3% of conflicts had no authored file in common and that the cross-agent gap weakens within repositories (p=0.078). A clean merge says nothing about compilation or semantics.

**Corrected by fact-check, use this instead:** The numbers are right, but there is no 'later study': all of them come from this one paper. The rates (119/601 and 48/115) come from a stratified sample that over-represents cross-agent pairs, so they are not population estimates. Within 60 repositories the gap was 28.3% vs 43.3% (p=0.078), and the authors explicitly do not claim a cross-vendor penalty. 47.3% is 79 of 167 conflicts.

- Rule: Do not trust "different files" as proof of safety. Trial-merge every pair (median 0.02 s locally), integrate one branch at a time, and run the full suite after each merge.
- Source: https://arxiv.org/html/2610.04779v1 (2026-10)

### 18. [strong] [CONFIRMED]

Claude Code worktrees branch from the remote default branch by default, not local HEAD. They are fresh checkouts without gitignored files or installed dependencies. Ignored files do not count as work at cleanup, so they can be lost.

- Rule: Before fan-out, push needed commits or set worktree.baseRef to "head". List small env files in .worktreeinclude, install dependencies, run a baseline test, and copy out ignored files before exit.
- Source: https://code.claude.com/docs/en/worktrees (living doc, read 2026-12-26)

### 19. [moderate] [not checked]

OpenAI reports about 1M lines and 1,500 PRs with no hand-written code. It replaced one giant AGENTS.md with a file of roughly 100 lines pointing to structured docs, enforced architecture with custom linters whose errors include remediation, and ran recurring cleanup agents. The author warns against assuming it generalises.

- Rule: When a documented rule keeps failing, promote it to a linter whose message tells the agent how to fix it. Schedule small cleanup PRs. Do not copy the minimal-gate merge policy without comparable automation.
- Source: https://openai.com/index/harness-engineering/ (2026-02-11)

### 20. [contested] [CONFIRMED]

METR's early-2025 trial found tasks took 19% longer with AI (CI +2% to +39%). Late-2025 estimates were -18% (CI -38% to +9%) for returning developers and -4% (CI -15% to +9%) for new ones. METR calls these likely a lower bound on speedup because of selection effects, and a bad proxy for real impact.

- Rule: Do not cite a fixed speedup or slowdown, or rely on self-reported savings. Track accepted outcomes, review time and rework for your own team.
- Source: https://metr.org/blog/2026-02-24-uplift-update/ (2026-02-24)

### 21. [moderate] [not checked]

DORA associates greater AI adoption with higher throughput and higher instability, and calls small batches a critical countermeasure. The article's own qualitative analysis covers 1,110 responses from Google engineers only, and the link is correlational.

- Rule: Split large agent changes into independently reviewable, testable units. Invest in test automation and track review turnaround, rework and recovery time rather than code volume.
- Source: https://dora.dev/insights/balancing-ai-tensions/ (2026-03-10)

### 22. [moderate] [not checked]

GitHub advises keeping broad cross-repo refactors, security, authentication, production-critical and ambiguous work for people. It also advises preinstalling dependencies through copilot-setup-steps.yml and batching review comments, because the agent starts as soon as a comment is submitted.

- Rule: Triage before delegating to a background agent: clear problem, acceptance criteria, working build environment, low blast radius. Submit feedback as one review.
- Source: https://docs.github.com/en/copilot/tutorials/coding-agent/get-the-best-results (living doc, read 2026-12-26)

## Failure modes

- Premature victory: a later session sees progress and declares the whole job done (Anthropic, 2025-11).
- One-shotting: the agent attempts everything and runs out of context mid-build (Anthropic, 2025-11).
- Features marked complete without end-to-end testing; stubs survive, as with audio recording in the DAW run (Anthropic, 2026-03).
- Weak verifier: the agent solves the wrong problem well (C compiler project).
- Lenient evaluator: it notices a real issue, then talks itself out of it (Anthropic, 2026-03).
- Over-eager reviewer: asked to find problems, it always finds some; fixing all of them adds needless abstraction and tests (Claude Code docs).
- Correction spiral: repeated fixes in a conversation already holding failed attempts (Claude Code docs).
- Parallel agents all hit the same bug and overwrite each other's fixes (C compiler project).
- Shared locks held too long or never released, collapsing throughput (Cursor).
- Peer agents without hierarchy become risk-averse and avoid hard problems (Cursor).
- Worktree starts from the remote default branch and silently lacks local commits, env files or dependencies (inferred from documented Claude Code defaults).
- Merge conflicts despite no shared authored files; clean merges that may still break semantics.
- Bloated or generated context file: higher cost without a significant success gain.
- Spec drift: scenarios contradicted by later test edits and left uncorrected.
- Spec over-ceremony: a small bug becomes 16 acceptance criteria.
- Time blindness: hours spent running full test suites instead of progressing (C compiler project).
- Pattern replication: the agent copies poor existing code, compounding drift (OpenAI).
- A stated boundary such as "don't push" can be lost when the conversation compacts; it needs a deny rule (Claude Code docs).

## Skill ideas

### agent-ready-repo (foundation)

Fixes: Bloated or generated context files, rules the agent ignores, and no runnable check.

- Find the exact install, single-test, typecheck, lint and run commands, and execute each one.
- Test each context-file line: could the agent find it, and would it look? If both are yes, delete it.
- Keep misleading spots, off-repo decisions and anything corrected twice; stay under 200 lines.
- Route the rest: path-specific to scoped rules, procedures to skills, zero-exception rules to command hooks or deny rules.
- Trigger every hook and deny rule once on purpose to prove it fires.
- Promote a repeatedly broken rule to a linter whose error states the fix.

Done when: Every listed command has been run successfully in a fresh checkout, each hook and deny rule has been seen to fire, and no remaining line fails the two-question test.

### delegate-with-proof (practitioner)

Fixes: Vague requests, wrong builds, correction spirals and unproven "done" claims.

- Write Goal, Context, Constraints and Done when; interview the user if Done when is not checkable.
- Skip the plan for small familiar changes; plan when work is ambiguous or multi-step.
- Create or locate the pass/fail check first. For behaviour changes, confirm the test fails and commit it before implementing.
- Implement in reviewable units without editing the committed tests.
- After two failed corrections, stop and restart fresh with a prompt that includes what was learned.
- Have a fresh-context reviewer compare the diff with the spec, reporting only correctness gaps.
- Archive the spec, or update it in the same commit as the behaviour.

Done when: The check's command and passing output are shown, the pre-change failure was observed, committed tests are unchanged or their edits justified, and every requirement maps to code or a test.

### parallel-worktrees (advanced)

Fixes: Colliding agents, stale worktree bases and broken integration after clean merges.

- Keep coupled work with one agent; fan out only units with separate checks and separate ownership.
- Freeze shared interfaces and commit them before splitting.
- Confirm the base commit in each worktree; the Claude Code default is the remote default branch.
- Provision env files and dependencies, assign separate ports and databases, and run a baseline test. Port and database separation is engineering judgement, not from a cited source.
- If all agents would hit one failure, build an oracle or bisection first.
- Trial-merge every pair even when files differ, then integrate one at a time with the full suite after each.
- Copy out ignored files before removing worktrees.

Done when: Each unit passed its own check from the intended base, all pairs were trial-merged, the full suite passed after every merge, and no worktree with unsaved work remains.

### unattended-run (expert)

Fixes: Overnight runs that build on a wrong assumption, stop early, overspend or touch forbidden things.

- Answer five preflight questions: what is done, how it checks itself, what it may touch, what stops it, who signs off.
- Create an init script, progress log and JSON feature list with every item failing; allow edits only to the pass field.
- Each session: read state and git log, smoke test, do one feature, verify end to end, commit, update the log.
- Set turn and spend caps; enforce boundaries with deny rules, sandbox and branch protection.
- Pilot on three items, fix the prompt, then scale.
- Add a separate evaluator only when the task exceeds reliable solo ability, and calibrate it against human verdicts.
- Print short test output, log details to files, and provide a sampled fast mode.
- On each model upgrade, remove one harness part at a time and compare results.

Done when: All five answers are written, caps and boundaries were tested, the pilot passed, each passing item has recorded evidence, and a named person approves the merge or deploy.

## Best sources

- [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices): Read in full. Current first-party rules, plus a table of advice that is now obsolete.
- [Evaluating AGENTS.md (arXiv 2602.11988v3)](https://arxiv.org/html/2602.11988v3): Best controlled evidence found on context files, with significance tests.
- [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps): Gives costs, evaluator tuning and which harness parts became unnecessary.
- [Building a C compiler with parallel Claudes](https://www.anthropic.com/engineering/building-c-compiler): Concrete account of when parallelism fails and how an oracle fixes it.
- [Codex best practices](https://learn.chatgpt.com/guides/best-practices): OpenAI's prompt structure, skill criteria and list of common mistakes.
- [Harness engineering](https://openai.com/index/harness-engineering/): Detailed account of docs structure, linters and cleanup agents, with stated limits.
- [Specification Artifacts Do Not Reduce Defects (ESEM 2026)](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ESEM.2026.84): Large independent test of vendor-derived spec claims, with an important scope caveat.
- [Asymmetric Repository Lineage Modeling (arXiv 2610.04779)](https://arxiv.org/html/2610.04779v1): Shows file overlap misses nearly half of conflicts between concurrent agent PRs.
- [METR uplift update](https://metr.org/blog/2026-02-24-uplift-update/): Honest account of why productivity estimates are currently unreliable.
- [Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees): Exact worktree defaults and cleanup behaviour. The returned page was truncated near the end.

## Not found or not confirmed

- A controlled test of Spec Kit or Kiro output against plain prompting. Only a company-run benchmark appeared in search, and I did not open it.
- A controlled study of local git-worktree parallelism; the conflict studies cover GitHub PRs.
- Controlled evidence for the two-failed-corrections rule or the 200-line limit; both are vendor guidance.
- Independent replication of the OpenAI, Cursor and Anthropic large autonomous builds.
- A METR estimate newer than February 2026.
- Faros telemetry on PR size and review time appeared only in search excerpts, so it is excluded from the findings.
- Lulla et al. on AGENTS.md efficiency was seen only through secondary citation here. Its abstract was read on 2026-12-27: see finding 25 in mcp-tools-skills.md.
- The body of the five-model specification-frame paper (arXiv 2609.23270). The PDF was unreadable; its abstract shows mixed results that shrink under stricter scoring, so it is excluded from the findings.

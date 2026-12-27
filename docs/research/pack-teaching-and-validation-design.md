# pack-teaching-and-validation-design

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Recommendation: one git repo that is also a valid Claude Code plugin, with 16-18 compact skills. Make about 7-8 model-invoked and the rest user-invoked behind one router. Symlink it for daily use and evaluate it with `claude plugin eval`.

Strongest evidence:
- SkillsBench v4: compact and standard skills beat comprehensive ones (+19.0/+21.5 vs +0.7 pp). Self-generated skills scored below no skill in all three configurations tested. The pack therefore needs human curation and paired testing.
- Claude Code docs: the skill listing gets 1% of the context window, and descriptions of the least-used skills are dropped first.
- Teaching: unrestricted AI help reduced unaided performance in two randomized studies. Hint-first guardrails removed the harm in one, without raising exam scores.

Design inference, not tested: default to shipping, ask at most one short prediction at a natural boundary, and record progress only from unaided evidence.

The default plugin-eval gate ignores the with/without delta, so check it separately. The recommended layout, SKILL.md template and eval harness are in skill_candidates. All counts and thresholds marked "proposed" are my judgement. No evals were run. Local Claude Code is 2.1.358.

## Findings

### 1. [strong] [not checked]

aihero.dev/skills groups its set into Getting Started, Main Flow, Shaping, Engineering, Productivity and Reference. It recommends `npx skills@latest add mattpocock/skills` for editable copies and also offers a read-only, self-updating Claude Code plugin. Its changelog runs to v1.3 (5 Oct 2026). Its featured list still shows /to-prd and /to-issues, while v1.1 names /to-spec and /to-tickets.

- Rule: Organise the pack by workflow position with one obvious main path, not by topic. Generate the public skill list from the repo so renamed skills do not linger.
- Source: https://www.aihero.dev/skills (page changelog to 2026-10-05)

### 2. [strong] [not checked]

The mattpocock README separates user-invoked skills (typed by the human, orchestrate) from model-invoked skills (reusable practices). User-invoked skills may call model-invoked ones but not other user-invoked ones. It warns that installing both the plugin and the skills.sh copy creates duplicates.

- Rule: Make workflows and side-effecting skills user-invoked, and shared disciplines model-invoked. Draw the call graph and reject any edge into a user-invoked skill. Offer one install method per machine.
- Source: https://raw.githubusercontent.com/mattpocock/skills/main/README.md (main branch, read 2026-12-26)

### 3. [strong] [not checked]

The mattpocock teach SKILL.md is 9,779 bytes, writing-for-agents is 10,886 and wait-what is 396 in the public tree. In the 42 skills installed locally under ~/.agents/skills (mostly but not all from that repo), SKILL.md files run from 157 to 12,623 bytes, average about 4.6 KB, and 24 of 42 set disable-model-invocation. Many skills also carry an agents/openai.yaml file.

- Rule: Proposed budget: aim for 2-6 KB per SKILL.md and treat 10 KB as needing justification. Very small skills that only compose others are fine.
- Source: https://api.github.com/repos/mattpocock/skills/git/trees/main?recursive=1 (main branch, read 2026-12-26)

### 4. [strong] [not checked]

The repo's ADR 0001 gives an explicit setup pointer only to skills whose output would be wrong without per-repo config. Skills that merely get better with config refer to project docs loosely.

- Rule: Classify each skill as a hard or soft dependency on setup. Hard: one line that stops and names the setup skill. Soft: read the config if present and continue without it.
- Source: https://raw.githubusercontent.com/mattpocock/skills/main/.agents/adr/0001-explicit-setup-pointer-only-for-hard-dependencies.md

### 5. [strong] [not checked]

ADR 0002 ships only promoted skills through an explicit skills array in plugin.json and keeps plugin.json and package.json versions in sync. It also records that Codex dropped symlinks on install, leaving skills empty, and that a pinned marketplace commit lagged behind the repo.

- Rule: Keep drafts out of the published manifest and list promoted skills explicitly. Do not use a symlink farm as the cross-agent distribution format.
- Source: https://raw.githubusercontent.com/mattpocock/skills/main/.agents/adr/0002-ship-as-a-claude-code-plugin.md (updates through 2026-10)

### 6. [strong] [CONFIRMED]

In Claude Code, the skill listing always includes every name, but its character budget is 1% of the model's context window. On overflow, descriptions of the least-invoked skills are dropped first. Combined description plus when_to_use is cut at 1,536 characters. Both are configurable (skillListingBudgetFraction, skillListingMaxDescChars). disable-model-invocation: true removes the description from context.

Fact-check note: Docs state that every name is always listed, the budget is 1% of the context window, least-invoked descriptions drop first, and the cap is 1,536 characters. Both settings exist. With disable-model-invocation: true, the description is not in context.

- Rule: New, rarely used pack skills lose their descriptions first, so budget for the user's whole installed set. Proposed: at most 8 model-invoked skills with descriptions of 300 characters or less. Check /doctor and /context after install.
- Source: https://code.claude.com/docs/en/skills.md (read 2026-12-26; local version 2.1.358)

### 7. [strong] [CONFIRMED]

Limits differ by surface. The Agent Skills spec caps name at 64 characters and description at 1,024, recommends under 5,000 tokens and 500 lines for SKILL.md, and wants references one level deep. Claude Code accepts extra fields such as disable-model-invocation and argument-hint, but claude.ai uploads and the Skills API reject them with an error.

Fact-check note: The spec confirms 64/1,024 characters, under 5,000 tokens, 500 lines and one-level references. The upload rejection is not in the cited spec. It is in Claude Code's skills.md: claude.ai and the Skills API accept only six fields and hard-error on others. Add that citation.

- Rule: Lint to the stricter limits: description at most 1,024 characters and directory name equal to name. Declare Claude Code as the target, and have a build step strip its extra fields if the pack is uploaded elsewhere.
- Source: https://agentskills.io/specification.md (read 2026-12-26)

### 8. [strong] [CONFIRMED]

Claude Code ignores unrecognised frontmatter fields silently. Malformed YAML still loads the body but with empty metadata, so /name works while automatic matching fails. After compaction it re-attaches only the first 5,000 tokens of each invoked skill, within a shared 25,000-token budget, most recent first.

Fact-check note: Docs state that unrecognized fields are ignored without an error, and that malformed YAML loads the body with empty metadata, so /name still works. After compaction, the first 5,000 tokens per skill are re-attached within a shared 25,000, most recent first.

- Rule: Add a frontmatter linter with a field allowlist, because manual /name testing hides a broken description. Put completion criteria and standing rules near the top, and persist workflow state to a file.
- Source: https://code.claude.com/docs/en/skills.md (read 2026-12-26)

### 9. [strong] [CONFIRMED]

A personal or project skill directory may be a symlink; Claude Code reads the target and loads it once even if several locations point to it. Marketplace plugins behave differently: links inside the plugin are preserved, links elsewhere in the same marketplace are copied in, and links outside it are skipped. Plugins installed from a local path keep only links that resolve inside the plugin.

Fact-check note: host-marketplace.md supports all the plugin symlink rules as worded. The personal/project symlink and load-once claim is in skills.md, not the cited page, so add that citation.

- Rule: Symlink each skill directory from the repo into ~/.claude/skills. Never link from a skill to files outside the repo. Duplicate-target loading is safe, but a symlink plus a plugin copy is still two installs.
- Source: https://code.claude.com/docs/en/plugins/host-marketplace.md (read 2026-12-26)

### 10. [strong] [CONFIRMED]

A plugin's manifest version takes precedence over the commit SHA. If version stays fixed, users keep the cached copy however many commits are pushed. A plugin from a marketplace added by local path loads in place and picks up edits at session start or /reload-plugins.

Fact-check note: Manifest version comes first, and a pinned version keeps users on the cached copy however many commits are pushed. Relative-path plugins in a locally added marketplace load in place, with edits applied at session start or /reload-plugins. To track commits, omit version from the marketplace entry as well as the manifest.

- Rule: Either omit version so users track commits, or bump it in every release and fail CI when skills changed without a bump. Use a local-path marketplace during development.
- Source: https://code.claude.com/docs/en/plugins/loading.md (read 2026-12-26)

### 11. [strong] [CONFIRMED]

The plugin manifest supports `engines` (Claude Code v2.1.323+) for a minimum version, but v2.0.15 through v2.1.75 reject a manifest containing it. `claude plugin validate` reports an error for plugin names starting with claude- or anthropic-.

Fact-check note: The engines requirement (v2.1.323+) and the v2.0.15 to v2.1.75 rejection match. The name rule is broader than stated: anthropics- and cc-plugin- prefixes, some exact names (e.g. claude-code), and 'official' beside claude/anthropic also error.

- Rule: Pick a name without those prefixes. Run `claude plugin validate --strict` in CI, and add engines only if those old versions need no support.
- Source: https://code.claude.com/docs/en/plugins-reference.md (read 2026-12-26)

### 12. [moderate] [CONFIRMED]

SkillsBench v4 (87 tasks, 18 configurations, 3 trials) found curated skills raised mean pass rate from 33.9% to 50.5%. Gains were +19.0 pp for compact, +21.5 standard, +14.5 detailed and +0.7 comprehensive skills. Tasks with 4 or more skills gained +10.1 pp versus +18-19 for 1-3. Software engineering gained +11.6 pp, and 13 of 87 tasks got worse. The length and count splits are observational, and the authors note some gain may come from extra context.

Fact-check note: All figures match v4 (14 Jun 2026). Missing caveat: the comprehensive bucket has only 5 of 87 tasks (compact 22, standard 22, detailed 38), so +0.7 pp is weak evidence. The authors nevertheless call these splits 'design ablations'. They do say length-matched baselines are still needed.

- Rule: Prefer compact procedures over exhaustive guides. Design flows so 1-3 skills are active per task. Test for harm as well as benefit.
- Source: https://arxiv.org/html/2602.12670v4 (2026-06-14)

### 13. [moderate] [CONFIRMED]

In the same benchmark, skills written by the solving model itself scored 8.1 to 11.5 pp below no skill in the three configurations tested, partly because of confidently wrong content.

Fact-check note: Deficits are -8.1, -11.3 and -11.5 pp. Confidently wrong content is one of four audited mechanisms; others include packs going unused and authoring displacing task work. The Claude Code arm also used a different effort level (max vs high) from its baseline.

- Rule: Do not ship a generated skill on plausibility. Require an opened source for each non-obvious rule, human review, and a positive paired result. This tested in-task self-generation, not researched authoring, so treat it as a warning rather than a prediction.
- Source: https://arxiv.org/html/2602.12670v4 (2026-06-14)

### 14. [strong] [CONFIRMED]

`claude plugin eval` (v2.1.269+) runs each case three times with the plugin and three times without, in isolated sessions. The default threshold is 1.0 on the with-plugin score only. The delta is reported but never affects the exit code. regex, tool_used, tool_order and file_exists graders are free; llm and baseline graders call a judge.

Fact-check note: Docs confirm v2.1.269+, three runs per arm, default threshold 1.0, and a delta that never changes the exit code. The four named graders cost no judge calls. Each llm or baseline grader makes three judge calls per run, which matters for budgeting.

- Rule: Budget six sessions per case plus judge calls. Parse results.json and fail separately on aggregates.meanDelta or a negative case delta. Pin both models, set --max-cost-usd, and exclude partial runs. Prefer free graders.
- Source: https://code.claude.com/docs/en/plugin-evals.md (read 2026-12-26)

### 15. [moderate] [not checked]

Agent Skills guidance suggests about 20 trigger queries per skill (8-10 positive, 8-10 negative), three runs each, a 0.5 trigger-rate threshold, a 60/40 train/validation split and about five iterations. The best negatives are near-misses that share vocabulary but need something else. Simple one-step prompts may not trigger even a matching skill.

- Rule: Use substantive prompts and take near-misses from sibling skills in the pack. Trigger-test only model-invoked skills. Choose the description by validation result, not by the last iteration.
- Source: https://agentskills.io/skill-creation/optimizing-descriptions.md (read 2026-12-26)

### 16. [moderate] [not checked]

Output-eval guidance is to start with 2-3 cases, run each with and without the skill in clean contexts, record tokens and duration, and write assertions after seeing first outputs. Assertions that pass in both arms should be removed or replaced, and instructions should be trimmed when pass rates plateau.

- Rule: Record quality delta, token delta and time delta together. Use the previous version as baseline when revising a skill, and no skill as baseline when deciding whether it deserves to exist.
- Source: https://agentskills.io/skill-creation/evaluating-skills.md (read 2026-12-26)

### 17. [moderate] [CONFIRMED]

In a randomized study of developers learning an unfamiliar async library (n=52), the AI group scored 4.15 points lower on a 27-point quiz (d=0.738, p=0.010), with the widest gap on debugging and no significant time difference. Patterns that kept asking conceptual questions scored 65-86% versus 24-39% for delegation-type patterns, but those groups had 2-7 people and were not randomized. The study used a chat tool, one task and about an hour.

Fact-check note: v3 (23 Nov 2026, 'Corrected numerical issues') gives n=52, a 4.15-point gap on 27 points, d=0.738, p=0.01, and no significant time difference. Pattern scores are 65-86% vs 24-39%, with groups of 2-7. The debugging gap comes from exploratory, non-pre-registered analysis.

- Rule: When the user wants to learn, have them explain or debug something without help, rather than only reading generated code. Prioritise debugging checks. Do not quote the pattern results as causal.
- Source: https://arxiv.org/html/2601.20245v3 (v3 2026-11-23)

### 18. [moderate] [CONFIRMED]

In a field experiment with nearly 1,000 Turkish high-school maths students, a plain GPT chat raised assisted practice by 48% but lowered unaided exam results by 17%. A hint-giving tutor raised practice by 127% with exam results about equal to control. AI users were over-optimistic about their learning.

Fact-check note: Wharton's summary and the PNAS paper (PMC12232635) both support 48%, 17%, 127% and a tutor exam result indistinguishable from control. The paper carries a correction (PMC12403119) whose content I could not read; check it before quoting figures.

- Rule: Never record mastery from assisted output or self-report; use an unaided check. Offer hints before answers in learning mode, and claim only that this limits harm. Transfer to professional developers is an inference.
- Source: https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/ (2024-08-27)

### 19. [contested] [CORRECTED]

A maths meta-analysis (55 studies, 181 effects) found worked examples helped by g=0.48, but pairing them with self-explanation prompts did worse than examples alone. A separate meta-analysis abstract reports practice testing beat restudy and all other comparison conditions.

**Corrected by fact-check, use this instead:** The ERIC abstract supports 55 studies, 181 effects, g=0.48 and the negative self-explanation moderator. That is a between-study moderator result, not proof that adding prompts causes harm. The practice-testing claim is not in the cited source and has no citation; add one or drop it.

- Rule: Do not stack techniques. Give a novice a worked example first; at a later encounter leave one step for them and ask for recall. Keep self-explanation prompts optional and short. Fading itself is not established by this evidence.
- Source: https://eric.ed.gov/?id=EJ1364058 (2023-03)

### 20. [strong] [not checked]

The installed mattpocock teach skill already covers stateful, multi-session lessons in a dedicated workspace, with learning records written only on demonstrated understanding, disclosed prior knowledge, corrected misconceptions or a changed mission. Superseded records are kept, not deleted.

- Rule: Do not rebuild a lesson generator. The new pack should teach inside real work, and adopt evidence-gated progress records in its own wording and format.
- Source: https://raw.githubusercontent.com/mattpocock/skills/main/README.md (local copy ~/.agents/skills/teach read 2026-12-26)

### 21. [strong] [not checked]

Anthropic's authoring guide says to avoid time-sensitive content, move superseded methods to an 'old patterns' section, add a table of contents to reference files over 100 lines, create at least three evaluations, and test on Haiku, Sonnet and Opus.

- Rule: Keep volatile facts out of SKILL.md. Put them in one dated reference file, each with value, source URL, checked date and expiry, and look them up live before a decision depends on them.
- Source: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices.md (read 2026-12-26)

## Failure modes

- Description silently dropped: a new skill has little usage, so an over-budget listing removes its description first and it stops triggering.
- Broken YAML goes unnoticed because typing /name still works.
- Comprehensive skills: long guides showed almost no gain in SkillsBench (+0.7 pp).
- CI is green while the skill adds nothing, because plugin eval gates on the with-plugin score and not the delta.
- Trigger success mistaken for usefulness. They need separate measurements.
- Duplicate skills when the plugin and symlinked or copied versions are both installed.
- A user-invoked skill is told to call another user-invoked skill, which the model cannot do on its own.
- Name collisions with installed skills such as teach, research, tdd, prototype, code-review and claude-api.
- Teaching prompts block delivery, so the user stops using the pack (inference; no direct study confirmed).
- Progress file records topics covered or self-reported confidence as mastery.
- Stale model names, prices, API versions or legal dates copied across several skills.
- Late instructions in a long skill are lost after compaction, since only the first 5,000 tokens are re-attached.
- Plugin updates never arrive because the manifest version was not bumped.

## Skill ideas

### pack-layout-and-setup (foundation)

Fixes: Skills guess the stack, eval location or teaching preference, and installs become duplicated or stale.

- Recommended layout: .claude-plugin/plugin.json; skills/<name>/SKILL.md with optional references/, scripts/, assets/; evals/<case>/prompt.md and graders/*.md; scripts/link and scripts/lint; GLOSSARY.md for maintainers; drafts/ outside the published manifest.
- Proposed composition for 16-18 skills: 1 router, 1 setup, about 7-8 model-invoked disciplines, and the rest user-invoked workflows.
- Because skills are symlinked individually, put anything a skill needs inside its own folder. Hold shared vocabulary in one model-invoked reference skill, not in a repo-root file.
- Setup detects the stack first, asks one question at a time with a recommended answer, shows the draft, then writes one short per-repo config file and a pointer in the existing CLAUDE.md or AGENTS.md.
- The link script refuses to overwrite a real directory or a link it does not own, reports name collisions, and warns if the plugin is also installed.
- Make setup a hard dependency only where missing config produces wrong output.

Done when: Every published skill appears exactly once in a fresh session, /doctor shows the listing within budget, strict validation passes, and the per-repo config exists and was approved by the user.

### skill-template (foundation)

Fixes: Skills that restate what the model already does, have vague endings, or mix volatile facts and lessons into the main procedure.

- Frontmatter: name; description (what it does, then 'Use when' with one trigger per distinct case; proposed 300 characters or less); disable-model-invocation: true for workflows and side effects; argument-hint if needed.
- Body order: outcome and done-when; required inputs and setup dependency; numbered steps, each ending in a checkable condition; decision rules with thresholds and their source; known failure modes; one 'Teach' block; pointers to references with the condition for opening each.
- Teach block: one prediction question tied to the decision being made, the point to reveal the answer, and one later unaided check.
- Delete any sentence whose removal does not change behaviour in a with/without run.
- Link references directly from SKILL.md. Use scripts for deterministic checks.
- Put volatile facts in references/current-facts.md with value, source, checked date and expiry.

Done when: The linter passes (allowed fields, name match, description limit, size, links resolve), each step has a verifiable end condition, and each threshold is either sourced or labelled as judgement.

### teach-while-shipping (practitioner)

Fixes: The user ships AI-generated systems without being able to explain or debug them, or abandons the pack because teaching interrupts work.

- Three modes set by the user: ship (no questions, one-line rationale at the end), guided (default), learn (hints first, the user does selected steps).
- Guided mode, proposed cap: one question per task, placed after a plan is agreed or a test result arrives, never mid-edit or during an incident. Skipping is free and is not asked again in that task.
- Ask for a prediction before revealing an eval result, failing component or cost estimate, then compare it with the observed result and explain the gap in up to three sentences.
- First encounter: full worked example. Next: leave one step for the user. Later: ask for recall without help.
- For mastery, use an unaided debugging or explanation check on a new case. Prefer debugging.
- Store progress in one user-level file outside project repos: skill, evidence, date, assisted or unaided, next check. Ask before creating it, and let the user inspect, edit or delete it.
- Do not store private code or project details. Mark outdated records superseded rather than deleting them.

Done when: The requested work is finished and verified, the question cap was respected, and any progress change cites dated unaided evidence.

### validate-skill-pack (advanced)

Fixes: Skills ship because they read well, although they do not trigger, do not beat the baseline, or make some tasks worse.

- Stage 0, no model cost: lint frontmatter, links, sizes, name collisions and expired facts; run `claude plugin validate --strict`.
- Stage 1, triggers: for each model-invoked skill write 3 positive and 3 near-miss prompts, with near-misses taken from sibling skills. Three runs each with --ablation none. For 8 skills that is 8 x 6 x 3 = 144 short sessions. Expand to about 20 prompts only for skills that fail.
- Pass rule: positives trigger in at least 2 of 3 runs, near-misses in at most 1 of 3. Record which sibling fired instead.
- Stage 2, value: 2-3 realistic cases per skill, three runs with and three without. That is 12-18 sessions per skill, or 216-324 for 18 skills, plus judge calls. Start with the riskiest five skills.
- Invoke user-invoked skills explicitly by /name in the with-arm; give the baseline the same task in plain words. Check how the harness handles this before relying on the delta, as it was not tested here.
- Measure real cost on a one-case pilot, then multiply; set --max-cost-usd from that. Do not quote a token estimate beforehand.
- Prefer regex, file_exists and tool_order graders. Use an llm grader only for judgements code cannot make. Do not count the Skill tool firing as value.
- Gate on with-score and delta separately. Three runs only detect large effects, so repeat borderline cases rather than trusting a small difference.
- Removal rule (proposed): delete or merge a skill if mean delta is zero or less after one revision, if every assertion also passes without it, or if it harms any case and cannot be narrowed. Demote it to user-invoked if it is useful but misfires.
- Rerun affected cases on every skill change, and the full suite on a model change.

Done when: Every published skill has a recorded trigger result where applicable, a complete paired run with pinned model and Claude Code version, a positive delta on at least one real case, no unexplained regression, and a keep, revise, demote or remove decision.

## Best sources

- [Claude Code: Skills](https://code.claude.com/docs/en/skills.md): Authoritative on frontmatter, listing budget, symlinks, invocation control and compaction.
- [Claude Code: Plugin evals](https://code.claude.com/docs/en/plugin-evals.md): First-party paired evaluation tool, including defaults, exit codes and cost controls.
- [SkillsBench v4](https://arxiv.org/html/2602.12670v4): Best quantitative evidence found on skill size, number and self-generation.
- [mattpocock/skills README](https://raw.githubusercontent.com/mattpocock/skills/main/README.md): The structural model the user asked for: invocation split, setup and install routes.
- [Agent Skills: Optimizing descriptions](https://agentskills.io/skill-creation/optimizing-descriptions.md): Concrete trigger-test protocol with near-misses and repeats.
- [Agent Skills: Evaluating skills](https://agentskills.io/skill-creation/evaluating-skills.md): Paired-run workflow, grading and pruning advice.
- [How AI Impacts Skill Formation](https://arxiv.org/html/2601.20245v3): Randomized evidence on developers learning with AI, with clear limitations.
- [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices.md): Official advice on concision, reference depth and time-sensitive content.

## Not found or not confirmed

- No study confirmed on teaching interruptions inside agentic coding sessions. Search excerpts from Iqbal and Bailey favour breakpoint delivery but report no detectable resumption-time effect in one study; the papers could not be read, so the one-question cap is judgement.
- Prediction before reveal: a search excerpt of a prequestion meta-analysis gave g=0.54 for the questioned items and 0.04 for other material, but the paper returned errors. If accurate, ask about the exact decision that matters.
- Effect sizes for practice testing: the ERIC abstract gives the direction only.
- No pooled effect found for fading worked examples, and no programming-specific meta-analysis found.
- The PNAS paper on the GPT tutor experiment was not opened; figures come from Wharton's summary.
- No published token cost for evaluating a pack of this size; session counts are arithmetic and dollar cost needs a pilot.
- No evals, installs or symlink tests were run (read-only task). How plugin eval treats disable-model-invocation skills in both arms was not confirmed.
- No official automatic mechanism found for expiring dated facts in skills; the expiry-date lint is a proposal.
- The SkillsBench page was read only in part, so its appendix tables were not checked. The full public file listing for mattpocock/skills was also only partly displayed; the wider size statistics come from local copies.
- Whether /to-prd and /to-issues on aihero.dev were formally renamed to /to-spec and /to-tickets is not stated there.

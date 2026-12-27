# existing-skill-packs

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Generic process packs (superpowers, mattpocock, addyosmani, Spec Kit, BMAD) are saturated. Tool-specific ML packs (Hugging Face, Orchestra) are broad but publish no lift data that I found. The visible gap is the decision layer between them: whether to prompt, retrieve or fine-tune, data and split hygiene, eval gates, agent reliability, and operations, joined into one zero-to-expert path.

Evidence on lift is contested. SkillsBench reports +16.6 pp for curated skills, but only +0.7 pp for "comprehensive" ones and negative results for self-generated ones. SWE-Skills-Bench found 92 of 98 public skills had no significant effect. A December 2026 test found superpowers cost about 2.9x per issue on a strong model, with a lower solve rate.

What appears to work:
- compact skills holding non-inferable details
- few, clearly distinct skills
- on-demand references that guide implementation, checking or repair
- checkable finish lines
- user-invoked orchestrators
- separate routing and lift tests, repeated when the model changes

Pages were read through a summarising fetch tool, so check exact wording before quoting.

## Findings

### 1. [moderate] [CONFIRMED]

SkillsBench v4 (87 tasks, 18 model-harness configurations): curated skills raised mean pass rate from 33.9% to 50.5% (+16.6 pp). Software engineering gained +11.6 pp (N=16). 13 of 87 tasks got worse. The authors call the setup optimistic because its skills were better than the ecosystem average (10.1/12 vs 6.2/12).

- Rule: Expect lift only from curated, high-quality skills. Test each skill for regressions as well as gains.
- Source: https://arxiv.org/html/2602.12670v4 (2026-06 (v4))

### 2. [moderate] [not checked]

In SkillsBench, compact (+19.0 pp) and standard (+21.5 pp) skills beat detailed (+14.5) and comprehensive (+0.7) ones. Tasks with 1 or 2-3 skills gained +18.0/+19.0 pp, against +10.1 pp with 4 or more.

- Rule: Keep each skill focused and avoid loading more than about 3 for one task. Move encyclopedic material to on-demand references or delete it. The comparison is across tasks, so treat 3 as a heuristic.
- Source: https://arxiv.org/html/2602.12670v4 (2026-06 (v4))

### 3. [moderate] [CONFIRMED]

Skills the agent wrote for itself scored below no skills: -8.1 pp (Claude Code + Opus 4.7), -11.3 (Codex + GPT-5.5) and -11.5 (Gemini CLI). Causes included packs the solver never found and confidently wrong content.

- Rule: Do not ship model-drafted skills unreviewed. Ground each rule in an opened source or an observed failure, then test it against a no-skill control.
- Source: https://arxiv.org/html/2602.12670v4 (2026-06 (v4))

### 4. [strong] [CONFIRMED]

SWE-Skills-Bench (98 public skills, 3,920 paired evaluations): 92 of 98 had no significant effect and mean pass ratio moved only from 76.6% to 76.9%. Single skills ranged from +17.7 to -17.0 points. Harmful skills anchored the agent on their templates over the task's instructions.

- Rule: Include only steps the agent actually skips. State that the user's task and the repo override any template in the skill.
- Source: https://arxiv.org/abs/2603.15401 (2026-03, v2 2026-10-27)

### 5. [moderate] [CORRECTED]

Olson's test of superpowers in Codex on 42 hard issues: the strongest model (Sol) fell from 65.5% to 54.8% solved while median cost rose from $0.75 to $2.19. Terra fell 2.4 points and the weakest model, Luna, gained 7.1. No confidence intervals are given in the post, issues were selected for difficulty, and the author works at OpenAI.

**Corrected by fact-check, use this instead:** Rates, costs and affiliation match. On difficulty, 30 issues came from the hard split of Longtail-SWE and the other 12 from SWE-bench-Live; I did not confirm that those 12 were chosen for difficulty. With 42 issues and no intervals, treat the differences as suggestive.

- Rule: Scale process to task size and model strength. Do not force a full brainstorm-plan-subagent chain on every task. Measure cost per solved task.
- Source: https://www.randalolson.com/2026/12/12/superpowers-plugin-coding-agent/ (2026-12-12)

### 6. [moderate] [CONFIRMED]

Vercel's Next.js evals: the skill was not invoked in 56% of cases and scored 53%, equal to no docs. Explicit instructions raised it to 79%, and an 8KB AGENTS.md index scored 100%. 'Explore project first, then invoke skill' beat 'You MUST invoke'. Vendor-run, and the post gives no eval count.

- Rule: Do not rely on auto-triggering for critical guidance. Put a short pointer in CLAUDE.md/AGENTS.md or make the skill user-invoked, and tell the agent to explore the project first.
- Source: https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals (2026-01-27)

### 7. [moderate] [not checked]

LangChain reports 82% completion with skills vs 9% without, but invocation peaked at 70% even when prompted. With about 20 similar skills Claude Code sometimes chose wrongly; with 12 it chose correctly every time. Vendor-run, and the post does not state the task count.

- Rule: In a 15-20 skill pack, keep the auto-triggered set small and non-overlapping, and make the rest user-invoked behind one router. Run routing tests across the whole pack.
- Source: https://www.langchain.com/blog/evaluating-skills (2026-03-05)

### 8. [moderate] [not checked]

SkillJuror held knowledge constant over 410 matched trials: a short root file with on-demand resources gave 17 more passing trials (+4.1%) than a flat file. Gains came when resources guided implementation, checking or repair, and shrank for strict formats and numeric cutoffs.

- Rule: Use references for actionable procedures and checks. Keep exact formats and thresholds inline in SKILL.md (the inline advice is an inference from the weaker results).
- Source: https://arxiv.org/abs/2606.11543 (2026-06-10)

### 9. [strong] [CONFIRMED]

Repository context files showed no significant success gain: LLM-generated -0.5% and -2%, developer-written +2.4% (p=0.21). Cost rose about 20%. Overviews did not meaningfully speed up finding files.

- Rule: Have any setup skill write only unusual conventions and non-functional requirements to CLAUDE.md, never a generated repo overview.
- Source: https://arxiv.org/html/2602.11988v3 (2026-02, v3 2026-09)

### 10. [contested] [CORRECTED]

Whether to phrase rules as prohibitions is contested. A study of 5,000+ Claude Code sessions found every individually helpful rule was a prohibition, and random rules helped as much as curated ones (+13.8 pp on a discriminative subset).

**Corrected by fact-check, use this instead:** Say 'over 5,000 agent runs of Claude Code with Opus 4.6 on SWE-bench Verified', not sessions. The authors limit the polarity finding to their data, and also found every individually harmful rule was a positive directive. +13.8 pp applies to both random and curated rules on the subset only. Abstract read, not the full paper.

- Rule: Use prohibitions for hard guardrails such as 'do not refactor unrelated code', and test wording instead of assuming it matters.
- Source: https://arxiv.org/abs/2604.11088 (2026-04, v2 2026-05-28)

### 11. [moderate] [not checked]

Superpowers' writing-skills guide matches form to failure: prohibitions for rules broken under pressure, positive recipes for wrong-shaped output, required template fields for omissions, observable conditionals for context-dependent behaviour. It says prohibitions did worse than recipes in its wording tests, but gives no sample sizes there.

- Rule: Name the observed failure type before choosing the wording. If a no-guidance control does not fail, do not write the rule. Use 5+ repetitions per variant.
- Source: https://raw.githubusercontent.com/obra/superpowers/main/skills/writing-skills/SKILL.md

### 12. [contested] [not checked]

The same guide warns that a description summarising the workflow can lead agents to act on the summary and skip the body. Anthropic's guide instead asks for both what the skill does and when to use it.

- Rule: State the capability briefly plus concrete triggers in third person. Never list the steps in the description.
- Source: https://raw.githubusercontent.com/obra/superpowers/main/skills/writing-skills/SKILL.md

### 13. [strong] [not checked]

Anthropic's authoring limits: SKILL.md under 500 lines, description up to 1,024 characters, name up to 64, references one level deep, and a table of contents in reference files over 100 lines. Test with every model you plan to use.

- Rule: Lint these limits in CI. Reserve fixed scripts for fragile operations and leave freedom where several approaches are valid.
- Source: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices

### 14. [strong] [not checked]

In Claude Code, listing text is truncated at 1,536 characters per skill. After auto-compaction each invoked skill keeps only its first 5,000 tokens, within a shared 25,000-token budget, and older skills can be dropped. disable-model-invocation: true keeps a description out of context.

- Rule: Put critical rules and the completion criterion near the top. Set disable-model-invocation on orchestrators, and persist long-workflow state to files.
- Source: https://code.claude.com/docs/en/skills

### 15. [strong] [not checked]

mattpocock/skills separates user-invoked orchestrators from model-invoked reusable disciplines, and a user-invoked skill never calls another user-invoked one. It adds a router (ask-matt) and a one-time per-repo setup skill. Its listed skills cover software process, not AI-system building.

- Rule: Copy this architecture, not the content: one router, one setup skill, a few user-invoked flows and a small set of shared disciplines.
- Source: https://raw.githubusercontent.com/mattpocock/skills/main/README.md

### 16. [moderate] [not checked]

The Husain/Shankar evals pack has 9 skills, starting from a router. It says to write evals only after error discovery and requires a human to read traces. Production monitoring, regression suites and cost are left out. Support is practitioner experience, not measured lift.

- Rule: Order eval work as traces, human notes, failure categories, code checks, then a judge validated on human labels. Add the missing regression, monitoring and cost gates.
- Source: https://github.com/ai-evals-course/evals-skills (2026)

### 17. [moderate] [not checked]

Orchestra's AI-Research-SKILLs spans 23 categories, mostly one skill per tool (vLLM, TRL, Axolotl, Qdrant and others). The page shows no with/without comparison, quality ratings are self-assigned, and its counts disagree (98, 90 and 87).

- Rule: Do not rebuild a tool catalogue. Write tool-neutral decision skills that point to current vendor docs or vendor skills.
- Source: https://github.com/Orchestra-Research/AI-Research-SKILLs (2026)

### 18. [moderate] [not checked]

Böckeler's trials of Spec Kit and Kiro found repetitive, tedious markdown, instructions ignored despite the specs, duplicated classes, and a small bug expanded into 16 acceptance criteria. Her trials were limited, and the tools have changed since.

- Rule: Offer a direct path for small changes and a spec path for larger ones. Keep one short reviewable artifact and check the code against it.
- Source: https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (2025-10-15)

### 19. [moderate] [not checked]

A scan of 31,132 marketplace skills flagged 26.1% with at least one vulnerability and 5.2% with patterns suggesting malicious intent. Skills with executable scripts had 2.12x the odds. These are detector results (86.7% precision), not confirmed exploits.

- Rule: Read every third-party skill and script before installing it and pin the commit. In this pack, keep scripts few, short and free of hidden network or credential access.
- Source: https://arxiv.org/abs/2601.10338 (2026-01-15)

## Failure modes

- The skill never triggers, so its content has no effect (56% of cases in Vercel's default setup).
- Similar skills compete and the wrong one loads; a new skill can silently take prompts from existing ones.
- The agent follows the skill's template over the task or the repo's own conventions.
- Exhaustive skills use context for almost no gain (+0.7 pp for comprehensive skills in SkillsBench).
- Heavy process on small tasks raises cost and time without better results, especially on stronger models.
- Model-written skills state wrong content confidently.
- The description summarises the workflow and the agent skips the body.
- Vague completion criteria let the agent stop early.
- Late instructions in a long SKILL.md are lost after compaction.
- Stale instruction files override the code: 90.1% of agent choices followed the outdated file in one 320-run study (https://arxiv.org/abs/2610.30571).
- Skills that helped an older model are kept after an upgrade without retesting.
- Evals start with generic metrics or an unvalidated judge before anyone reads traces.
- Third-party skills with scripts are installed without review.

## Skill ideas

### ai-dev-router (foundation)

Fixes: Users cannot tell which of 15-20 skills applies, and auto-triggering is unreliable among similar skills.

- Make it user-invoked with disable-model-invocation: true.
- Inspect the repo and any existing traces, evals or datasets before recommending anything.
- Classify the request: build an AI system, or use AI tools to build software. Then identify the stage: frame, data, build, evaluate, ship or operate.
- Recommend one next skill and state the evidence for that choice.
- Send small, reversible changes straight to implementation without a spec.
- In teach mode, explain the decision and ask the user to predict the outcome before running the step.

Done when: One next skill is named, with the repo evidence behind it and the artifact that will show the stage is complete.

### choosing-the-ai-approach (practitioner)

Fixes: Existing packs teach individual tools, so agents jump to RAG, agents or fine-tuning without showing that a simpler option fails.

- Write the task, the cost of an error, and the latency and budget limits before naming a tool.
- Collect real or representative examples and hold some out.
- Run the simplest baseline first: non-LLM code where possible, then a single prompted call.
- Read the failures and label each as missing knowledge, wrong behaviour, missing action or bad input.
- Match the fix to the dominant label: retrieval for missing knowledge, tools for missing action, prompt changes and then fine-tuning for behaviour.
- Move to a more complex design only if it beats the baseline on held-out examples within the limits.
- These steps are the researcher's synthesis; confirm them against the fleet's RAG, agent and fine-tuning findings.

Done when: A decision record shows baseline and candidate results on the same held-out set, labelled failures, and the reason for the chosen complexity.

### gating-ai-changes (advanced)

Fixes: The evals pack reviewed here leaves out regression suites, production monitoring and cost, so AI changes ship without a release gate.

- Require error discovery first: a human reads traces and writes the failure notes.
- Use code checks for objective failures and an LLM judge only for subjective ones.
- Validate the judge against human labels and report TPR and TNR separately.
- Turn each confirmed production failure into a regression case.
- Compare each change with the current version on quality, cost and latency, and agree limits before running.
- Use pass^k for high-risk actions where every trial must succeed, and pass@k where retries are acceptable.
- Define the monitoring signal and rollback trigger before release.

Done when: One command runs the suite and reports pass or fail against pre-agreed limits, and the rollback trigger is written down.

### testing-skills (expert)

Fixes: Most public skills show no measurable effect, and authors rarely test routing or lift.

- Run the task without the skill first. If the control does not fail, do not write the skill.
- Test routing with the whole pack installed, including prompts where the skill should stay unloaded.
- Test lift with the skill forced on, against no skill or the prior version.
- Use at least 5 repetitions per wording variant and read the outputs.
- Record pass rate, tokens, turns, tool errors and time. Keep failed runs separate in cost comparisons.
- Delete any sentence that does not change behaviour.
- Repeat the no-skill baseline after each model upgrade and retire skills that no longer help.

Done when: Each skill has recorded routing results, a with/without comparison with run counts, and a keep, revise or retire decision for the current model.

## Best sources

- [SkillsBench v4](https://arxiv.org/html/2602.12670v4): Broad lift data by skill length, skill count, domain and authorship.
- [SWE-Skills-Bench](https://arxiv.org/abs/2603.15401): Paired evaluation of 98 public skills on software tasks, and the main counterweight to SkillsBench.
- [Randal Olson: Superpowers benchmark](https://www.randalolson.com/2026/12/12/superpowers-plugin-coding-agent/): Recent cost and solve-rate test of a popular process pack across three model strengths.
- [mattpocock/skills README](https://raw.githubusercontent.com/mattpocock/skills/main/README.md): The reference architecture the user asked for: router, setup and the invocation split.
- [mattpocock writing-for-agents](https://raw.githubusercontent.com/mattpocock/skills/main/skills/productivity/writing-for-agents/SKILL.md): Rules for completion criteria, pointers and pruning.
- [Superpowers writing-skills](https://raw.githubusercontent.com/obra/superpowers/main/skills/writing-skills/SKILL.md): Test-first skill authoring and matching wording to the failure type.
- [Claude Code skills documentation](https://code.claude.com/docs/en/skills): Truncation, compaction and invocation behaviour that constrains the design.
- [Langfuse: How to evaluate an agent skill](https://langfuse.com/blog/2026-12-01-how-to-evaluate-an-agent-skill): Separates routing from lift and lists measurement pitfalls.
- [AI Evals course skills](https://github.com/ai-evals-course/evals-skills): Focused AI-engineering pack with a clear order of work and stated exclusions.
- [Hugging Face skills](https://github.com/huggingface/skills): First-party training, Hub and deployment skills to link to instead of duplicating.

## Not found or not confirmed

- Independent with/without results for the Hugging Face, Orchestra, BMAD, Spec Kit or mattpocock packs. BMAD, superpowers and addyosmani list eval folders or harnesses, but I did not open them or see results.
- Any benchmark of skills specifically for AI/ML engineering. SkillsBench v4 has no separate ML domain.
- Any measured evidence that a skill pack teaches people, as opposed to helping an agent finish tasks.
- Official MLflow or Weights & Biases skill repos. One search surfaced only an MLflow pull request and a W&B pack under a personal account; mlflow/skills and wandb/skills were not checked.
- The total listing budget for skill descriptions in Claude Code; the relevant section was cut from the text I received.
- Token and cost results from SkillsBench Appendix L, which I did not read.
- The exact wording of the one-sentence fix for stale instruction files; the abstract page does not give it.
- Proof that the coverage gaps are real across all packs. The gap analysis is an inference from the README-level pages opened here, not an exhaustive survey. A 28-skill ai-engineering-skills repo covers many of these topics by name, but shows 0 stars and no visible evals.

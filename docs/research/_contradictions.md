# Contradictions between topics

- Human judge format: practitioners prefer binary labels, while an October 2026 paper finds binary loses ranking resolution (against GPT-4 labels). Resolve by use: binary to gate a named failure, finer scales to rank candidates.
- Skill value: SkillsBench reports +16.6 points for curated skills, but only about +0.7 for comprehensive ones and losses for self-generated ones; SWE-Skills-Bench found 92 of 98 public skills had no significant effect. Do not assume lift; test each skill and keep it compact. The user's 'A to Z' scope should therefore live in on-demand references, not in long skill bodies.
- Context files: one topic reports no significant success gain at about 20% higher cost, while a paper read only as an abstract (arXiv 2601.20404, 124 pull requests, opened 2026-12-27) associates AGENTS.md with lower median run time and fewer output tokens. Treat efficiency as contested.
- Multi-agent systems: vendors report large gains (Anthropic 90.2%, without a budget-matched baseline), while equal-budget studies attribute much of the gain to extra compute, and cooperating coding agents averaged 30% lower success. Default to one agent; parallelise only independent, isolated work.
- Coding productivity: METR's early-2025 trial found 19% longer task time, later METR estimates lean towards speedup with intervals including zero, and Microsoft's quasi-experiment found 24% more merged PRs. The outcomes differ (task time versus PR count), so they cannot be combined.
- Maintainability: static-analysis warnings and complexity rose persistently after adoption, but one RCT found no significant downstream maintainability difference.
- Learning with AI: unstructured help lowered comprehension in small trials, while instructor-designed tools improved proctored results in a 7,200-student trial. Course policy splits the same way: CS336 bans AI implementation and CMU 17-445 encourages it. Use explicit learning and shipping modes.
- Learning order: fast.ai is top-down and Karpathy bottom-up, while university courses share a foundations-first spine. No controlled comparison was found; route by goal and diagnosed ability.
- Retrieval: grep won on conversational-memory QA, semantic search won on repository QA, and vendor data favours both. No universal default is supported.
- AI review quality: precision or acceptance ranges from 3-15% to 36%, 55-73% and 65%, but the definitions differ (benchmark precision, acceptance, resolution, addressed). Do not compare them directly.
- Harness investment: long autonomous builds are reported as successful with elaborate harnesses, while other evidence says prompts, context and scaffolding should shrink with stronger models. Ablate harness parts at each model upgrade.
- Sample sizes: 20-50 real failures, 50-100 expert labels, 100 traces and about 969 questions appear in different topics. They serve different purposes: finding failures, calibrating a judge, and detecting a 3-point difference. Skills must state the purpose beside each number.
- Eval gates: several topics make evals the release gate, while postmortems and the Copilot study show offline evals missing regressions or not tracking online results. Treat evals as necessary but insufficient, and pair them with canary, monitoring and rollback.
- EU AI Act timing: the data-engineering topic could not confirm enforcement and Omnibus effects, while the governance topic gives post-Omnibus dates from Commission pages. Use the governance dates, marked as needing a live check.

# Overlaps that were merged

- Learning path: ml-learning-path + learning-path-router + ai-dev-router -> one user-invoked entry skill that diagnoses ability and routes to other skills.
- Teaching mode: learn-without-outsourcing + learn-while-shipping -> one skill, or a shared teaching reference used by all skills.
- Approach choice: choosing-the-ai-approach + choose-the-lever + ai-use-case-gate + choose-retrieval (the decision part) + choose-agent-architecture (the decision part) -> one 'choose the approach' skill with branch references.
- Error analysis: error-analysis-first + error-analysis + triage-agent-failures -> one skill.
- Eval building: eval-before-agent + build-eval-suite + build-private-agent-benchmark + red-team-the-grader -> one skill with an agent-benchmark and grader-attack reference.
- Judges: validate-judge + calibrate-judge -> one skill, or a branch of eval building.
- Release: eval-gate + gating-ai-changes + compare-agents-with-statistics + release-ai-change + staged-ai-rollout + prove-production-ready -> one gate-and-release skill; statistics belong in a reference.
- Agent security: agent-guarantees (listed twice) + threat-model-agent + red-team-agent -> one skill; sandbox-coding-agent + vet-agent-supply-chain -> a second skill for securing the developer's own coding setup.
- Agent tools: build-agent-tools + design-agent-tools + designing-agent-tools + building-mcp-servers -> one skill with an MCP reference.
- Long-running agents: long-running-harness + durable-agent-runs + long-run-context + bounded-agent-loop + unattended-run -> one skill for agents you build; put the unattended coding-run branch in the delegation skill.
- Repo instructions: agent-ready-repo + placing-agent-instructions + lean-agent-context + prompt-diet (the CLAUDE.md part) -> one skill.
- Prompt work: prompt-diet + optimise-prompt -> one skill; cache-aware-layout + prompt-cache-audit -> one caching skill or a cost reference.
- Coding delegation: delegate-with-proof + parallel-worktrees + unattended-run -> one skill.
- Testing and review: honest-green + tests-that-can-fail + property-hunt -> one test skill; review-ai-diff + merge-readiness-review -> one review skill. Both must stay distinct from the user's installed tdd and code-review skills.
- Training: training-sanity-ladder + training-run-preflight + prove-the-training-loop + diagnose-training-run -> one skill; plan-training-compute + budgeted-pilot -> one planning skill or a branch of it.
- Experiments: design-training-experiment + run-experiment + audit-result + ml-project-gates + supervise-research-agents -> one experiment skill; reproduce-paper can be a branch.
- Post-training: sft-preflight-and-run + rl-with-verifiers + distill-to-a-smaller-model -> one skill with a reference per method.
- Data: leakage-audit + data-filter-audit + label-dataset + dataset-provenance-gate + rerunnable-data-pipeline -> one or two skills (dataset quality and splits; pipelines and provenance).
- Retrieval: eval-retrieval + secure-and-fresh-index -> one build-retrieval skill.
- Serving: choose-serving-path + benchmark-and-tune-serving + route-and-fallback -> one skill.
- Operations: instrument-llm-app + respond-to-ai-incident + incident-copilot -> one operate skill; keep incidents in AI systems separate from using AI on general incidents. migrate-model can be a branch of the release skill.
- Code maintenance: migrate-at-scale + bulk-migrate + upgrade-dependency -> one skill; safe-infra-change can be a branch or fold into guardrails.
- Governance: eu-ai-act-triage + ai-release-evidence-pack + oversight-and-failure-ux -> one skill with dated legal references.
- Skill authoring: writing-tested-skills + testing-skills -> one skill, or internal tooling for the pack, since the user already has writing-for-agents.
- measure-ai-impact and tune-agent-cost have no true duplicate, but are better as references under release and operations if the pack must stay within 15-20 skills.

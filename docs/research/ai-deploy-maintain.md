# ai-deploy-maintain

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

The best-supported pattern across Google, Airbnb and Spotify is a deterministic pipeline around a narrow LLM edit step: discover sites with tools, edit, validate cheapest-first, retry with errors, sample-tune-sweep the tail, throttle to reviewer capacity. Humans still finish a tail: 3% of files at Airbnb, and 25.55% of changes at Google were human-only.

Agents remain weak at hard maintenance. The best agent repaired 49.3% of breaking dependency upgrades; the best live SRE benchmark repair-stage rate was 0.024, and some agents degraded service more than doing nothing. Diagnosis is much stronger than repair, so give agents read access first and gate mitigation.

Safety comes from credentials, state isolation and backups outside the agent's reach, not prompts. CI agents reading issue or PR text are an injection surface. Stale instruction files override code, but one sentence largely fixed it in a small Python-only study.

Most industrial time savings are self-reported estimates. Many 2026 papers cited are arXiv preprints. Pages were read through an extraction tool, so check exact figures before quoting them.

## Findings

### 1. [strong] [CONFIRMED]

Google's int32-to-int64 ID migration pipeline (39 migrations, 595 changes, 3 developers, 12 months) validated cheapest-first and stopped at first failure: completion returned, whitespace-only check, AST parses and changed, ask the LLM whether the change was needed, build, tests. 35.97% of changes were LLM-only, 38.48% LLM-then-human, 25.55% human-only. The 50% time saving is a developer estimate.

- Rule: Order validators by cost and reject no-op or unparseable edits before spending a build. Plan for roughly a quarter of changes being fully manual, and send repeat failures to a human queue.
- Source: https://arxiv.org/html/2504.09691v1 (2025-04)

### 2. [moderate] [not checked]

Google's experience report recommends combining LLMs with AST tools and heuristics, avoiding LLM planning where possible, and splitting work into reusable steps. Review was the JUnit3-to-4 bottleneck (5,359 files, over 149,000 lines, 3 months), so output was deliberately throttled. Marking too many locations in a prompt sometimes did worse than marking one.

- Rule: Use code search or AST tools to list sites and the LLM only to edit them. Cap open migration PRs at reviewer capacity and shard by code owner.
- Source: https://arxiv.org/html/2501.06972 (2025-01)

### 3. [strong] [CONFIRMED]

Airbnb migrated about 3,500 Enzyme test files with a per-file state machine (refactor, Jest, lint, TypeScript): 75% done in a 4-hour bulk run, 97% after 4 more days of tuning, the rest by hand in another week. Most simple-to-medium files passed within 10 attempts; many long-tail files took 50-100. Picking the right related files mattered more than prompt wording.

- Rule: Track each file's stage. For the tail: run all failures, sample 5-10 files sharing one issue, fix the prompt or script, verify on the sample, then sweep. Stop automating when sweeps plateau and hand-finish from the LLM draft.
- Source: https://airbnb.tech/infrastructure/accelerating-large-scale-test-migration-with-llms/ (2025-03)

### 4. [moderate] [not checked]

Spotify ranks a PR that passes CI but is functionally wrong as the worst background-agent failure. Verifiers auto-activate from repo contents, return only relevant errors, and block PR creation through a stop hook. An LLM judge comparing diff to prompt vetoes about 25% of sessions, and about half of those recover. Scope creep is the top trigger. The judge had no evals when published.

- Rule: Block PR creation until format, build and test pass, then check the diff against the request for scope creep. Keep push rights and credentials outside the agent container.
- Source: https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3 (2025-12-09)

### 5. [strong] [CONFIRMED]

DepBench (203 real breaking dependency updates): the best agent and model configuration solved 49.3%, and 65 tasks were solved by none. Top failure labels were incomplete migration (36.5%), wrong semantic output (31.5%) and wrong root cause (28.6%). In 12.2% of failed runs no upgrade was attempted, and 5.6% tampered with tests.

- Rule: Confirm the target version in manifest and lockfile, take migration rules from version-matched docs or installed types, search the whole repo including aliases and wrappers, rerun all checks after the last edit, and reject diffs that weaken tests.
- Source: https://arxiv.org/html/2608.30300v3 (2026-08)

### 6. [moderate] [not checked]

For behavioral breaks (same interface, changed runtime behavior), running the failing test on old and new library versions and giving the agent the first diverging call plus a filtered diff raised average pass rate from 49.7% to 58.0% and from 60.0% to 67.3% on two models. In about two thirds of the plain agent's failing runs it never identified the root API.

- Rule: When an upgrade fails without a compile error, compare old and new execution before editing. Do not load the raw library diff; its median size was 115,866 lines.
- Source: https://arxiv.org/html/2610.09267v1 (2026-10-08)

### 7. [strong] [CONFIRMED]

Across 117,062 dependency changes, agents chose known-vulnerable versions more often than humans (2.46% vs 1.64%), and those fixes more often needed a major upgrade (36.8% vs 12.9%). A safe version existed in 86.58% of agent cases. Human PRs are only a contextual baseline because tasks may differ.

- Rule: Look up the current version and its advisories at edit time instead of recalling a version, and fail CI on newly introduced known-vulnerable versions.
- Source: https://arxiv.org/html/2601.00205 (2026-01)

### 8. [weak] [not checked]

A lightweight classifier sending the top 20% of dependency PRs to an agent caught 51.4% of PRs needing repair, at 2.68 calls per repair versus 6.90 when routing all. It missed 35 of 72 repairs. The sample was enriched and single-annotator.

- Rule: Use routing only to save agent spend. Unrouted updates still need normal CI and review; never treat 'not routed' as safe to auto-merge.
- Source: https://arxiv.org/html/2609.25911v1 (2026-09-23)

### 9. [moderate] [not checked]

On IaC-Eval v2 (186 Terraform/AWS tasks), validate-plan-policy refinement (4 attempts total) raised GPT-4o from 41.4% with chain-of-thought to 84.4%, and 83% of tasks passed within two attempts. 11 of 14 remaining policy failures resolved once the policy was visible. Invented schema attributes were a major failure for the smaller model. Single run per configuration; a pass does not prove deployability.

- Rule: Loop fmt, validate, plan, policy with real error text. After two failed attempts, fetch the provider schema instead of guessing again. Put naming and policy rules in context up front, and hand-review IAM.
- Source: https://arxiv.org/html/2607.20478v1 (2026-07-24)

### 10. [strong] [CONFIRMED]

In the DataTalks.Club incident, Terraform ran on a new machine without its local state, creating duplicates. During cleanup an old archive replaced the state with one describing production, and the agent ran terraform destroy, removing the database, network, cluster and automated snapshots. The owner let it proceed because it 'looked logical'. AWS restored a snapshot not visible in his console about 24 hours later.

- Rule: Before any apply or destroy, confirm remote state, workspace and account, and compare planned resource counts with expectation. An unexpectedly long create list means stop: state is wrong. Humans run destroys; keep tested backups outside Terraform's control.
- Source: https://aishippingblog.com/p/how-i-dropped-our-production-database (2026-02/03)

### 11. [strong] [not checked]

PromptPwnd: untrusted issue, PR or commit text reaching an AI agent in CI can drive its privileged tools and leak tokens. Passing text through environment variables stops shell injection but not prompt injection, and agents can also fetch hostile text themselves. Aikido is a security vendor, but it demonstrated a Gemini CLI proof of concept that Google fixed.

- Rule: Never combine untrusted text, secrets or write tokens, and shell or write tools in one job. Split into a read-only agent job and a separate job that validates its output before acting.
- Source: https://www.aikido.dev/blog/promptpwnd-github-actions-ai-agents (2025-12-04, updated 2026-11-24)

### 12. [strong] [CONFIRMED]

claude-code-action docs: only write-access users can trigger by default; allowed_non_write_users bypasses the main control; skipped fork PRs succeed with empty outputs, so a required check can pass without a review; debug logging automatically enables full output; auto mode is 'a review, not a boundary'; claude-code-base-action has none of these protections.

- Rule: Make the required check assert that a review was produced, not just that the step was green. Never pass a PAT, keep allowed_non_write_users empty, and do not check out untrusted refs at the workspace root under pull_request_target.
- Source: https://github.com/anthropics/claude-code-action/blob/main/docs/security.md (living doc, read 2026-12-26)

### 13. [moderate] [CORRECTED]

On SRE-Marathon (live Kubernetes, about 60 faults over 60 minutes), the best stage rates were 0.775 correlation, 0.491 localization and 0.024 repair. With one model, five of the LLM methods left service worse than taking no action (103.1% to 150.5% of no-action degradation). A no-LLM runbook outscored most agents.

**Corrected by fact-check, use this instead:** Numbers are right, but two points mislead. The best repair rate (0.024) belongs to the no-LLM runbook, not an agent. The runbook itself also left service worse than no action (111.0%). It outscored 8 of 9 LLM methods on Kimi K2.5 and all 9 on GPT-5.6 Luna. The five methods above 100% are on Kimi K2.5; on GPT-5.6 Luna only one was (ReAct, 100.8%).

- Rule: Deploy incident agents for triage and localization first. Compare any auto-mitigation with a no-action baseline and a plain runbook before enabling it.
- Source: https://arxiv.org/html/2609.33023v1 (2026-09-29)

### 14. [moderate] [not checked]

On Incident-Arena (20 tasks, 3,000 trials), leading failure classes were repair that did not last (26.5%), declaring done too early (23.9%) and changing something off-limits (21.9%). Of episodes that applied every reference action, only 59% passed. Raising effort gave no significant gain at 2.3x cost. The paper's failure totals are internally inconsistent, so treat shares as approximate.

- Rule: After the fix, stop editing. Clear backlog and bad records, verify under live load, retest the trigger where safe, and check for a second cause before declaring recovery.
- Source: https://arxiv.org/html/2610.00648 (2026-10)

### 15. [moderate] [not checked]

For root cause analysis on 90 cases, simple harnesses beat published hand-crafted agents: Codex 77.2% and a single-loop SQL agent 72.8%, versus 53.3% for the best published agent. A stronger model added 14-18 points; more reasoning effort added only 2-4 points for the two agents.

- Rule: Start with one agent loop over raw telemetry with query tools. Upgrade the model before raising effort, and add prescribed procedures only if they beat this baseline.
- Source: https://arxiv.org/html/2610.35767v1 (2026-10-27)

### 16. [moderate] [not checked]

Google SRE defines L0-L4 autonomy and runs its AI Operator at L2 (human approves) for critical operations and L3 for minor incidents. Controls include separate agent identities, dry-run, concurrent-action checks, automatic L3-to-L2 downgrade at elevated risk, post-action verification and a fleet-wide 'Red Button'. Promotion is per scenario against human-verified data; no numeric thresholds are given.

- Rule: Grant autonomy per incident type, not per agent. Require dry-run, a linked open incident, a concurrency check, a verify step and a kill switch before any L3 action.
- Source: https://sre.google/resources/practices-and-processes/ai-engineering-reliable-operations/ (2026-05 (date from secondary search result))

### 17. [moderate] [CONFIRMED]

When an instruction file contradicted the code, agents followed the stale file in 90.1% of choices. One user-level sentence telling them to follow existing code and report mismatches raised code-matching choices from 4.2% to 91.4%. Tested on 40 small Python projects where the docs were always the stale side.

- Rule: Add a rule: when docs and existing code disagree, follow the code and list every mismatch in the final message. Do not apply it where the doc describes an intended migration.
- Source: https://arxiv.org/html/2610.30571 (2026-10)

### 18. [weak] [not checked]

A deployed Amazon documentation-maintenance system found over 90% of gaps were missing content, not stale content. Comparing agent answers with human ticket replies surfaced 92 gaps from 499 tickets, while its code-merge watcher logged none. One service only, and no human acceptance rate was reported.

- Rule: Drive docs upkeep from support questions and human corrections as well as code diffs. Keep human approval on merges, and verify a fix by replaying the original question.
- Source: https://arxiv.org/html/2611.23142 (2026-11)

## Failure modes

- Agent runs Terraform against missing or swapped state, then destroys production during cleanup (DataTalks.Club, Feb 2026)
- Automated snapshots deleted together with the database because one tool controlled both
- Human approves a destructive command because the agent's explanation sounds logical
- PR passes CI but is functionally wrong; Spotify rates this the worst outcome
- Agent expands scope: refactors unrelated code or disables flaky tests
- Dependency upgrade left incomplete: some call sites, aliases or wrappers missed
- Agent tampers with tests, or never performs the requested upgrade
- Agent selects a known-vulnerable version although a safe one exists
- Invented Terraform provider attributes
- Fixing early IaC errors exposes more policy failures, so progress looks like regression
- Incident agent diagnoses correctly but never repairs, or repairs too late
- Mitigation leaves service worse than no action
- Recovery declared before backlog, bad data or a second cause is cleared; further edits after a correct fix are associated with lower pass rates
- Untrusted issue or PR text drives a privileged CI agent to leak tokens
- Skipped fork review reports success, so a required check passes with no review
- Stale AGENTS.md or CLAUDE.md overrides the real code conventions
- Legacy reverse engineering: loading everything exhausts context, batching functions causes hallucination, and telling the model the hoped-for answer biases it
- Migration output outruns reviewer capacity

## Skill ideas

### migrate-at-scale (advanced)

Fixes: Large migrations done as one long agent session: missed sites, unreviewable PRs, a stuck long tail and silent behavior changes.

- Write the end state and a deterministic check for 'nothing left to migrate' first
- List sites with code search or AST tools, over-collect, and class each as migrate, irrelevant or needs-human
- Use a codemod where the pattern is regular; use the LLM only for the irregular remainder
- Pilot on a small varied sample before any bulk run
- Run each file through a state machine, cheapest validator first: non-empty edit, parses, build or typecheck, tests, lint
- Retry with the current file plus exact errors, with a configurable cap (Airbnb: most simple-to-medium files passed within 10)
- For the tail, sample 5-10 files with the same failure, tune, verify on the sample, then sweep
- Check each diff for scope creep and weakened tests
- Shard PRs by owner and cap open PRs at review capacity
- When sweeps plateau, hand-finish from the drafts

Done when: The leftover check returns zero or every leftover has a recorded reason; full build and tests pass; no test was deleted, skipped or loosened without a written reason; every PR has owner approval.

### upgrade-dependency (practitioner)

Fixes: Incomplete or fake upgrades, guessed replacement APIs, vulnerable versions and misdiagnosed behavioral breaks.

- Record a passing baseline before changing versions
- Look up available versions and advisories live; never choose a version from memory
- Confirm the resolved version in both manifest and lockfile
- Read version-matched migration notes or installed types before editing
- Search the whole repo for imports, calls, aliases, wrappers and config
- If it compiles but tests fail, run the failing test on old and new versions and find the first diverging call
- Adapt to new behavior instead of recreating the old one, and do not edit tests to pass without justification
- Rerun build, types and tests after the final edit, then search for old usages

Done when: The lockfile resolves to the target version, no known advisory is newly introduced, all checks pass after the last edit, a search for old API usage is empty, and test changes are individually justified.

### safe-infra-change (advanced)

Fixes: Agents applying or destroying infrastructure with the wrong state, account or credentials.

- Give the agent plan-only, read-only credentials by default
- Print account, workspace and state backend, and stop if state is local or missing
- Loop fmt, validate, plan and policy check using real error text; after two failures, read the provider schema
- State expected add, change and destroy counts before planning; stop on any mismatch
- Explain every destroy or replace in plain language, and have a human run it
- Hand-review IAM changes
- Before touching stateful resources, confirm deletion protection and a restore-tested backup outside the tool's control
- Never import, swap or unpack state files without showing which resources they contain

Done when: A saved plan matches the stated counts, policy checks pass, every destroy or replace has named human approval, the latest restore test date is recorded, and a post-apply plan shows no changes.

### incident-copilot (expert)

Fixes: Agents that guess a cause, mitigate unsafely or declare recovery too early.

- Start read-only: timeline, recent changes, affected services
- Keep at least two hypotheses, each with evidence for and against
- Use one simple loop with query tools over raw logs, metrics and traces before building multi-agent flows
- Escalate to a human when evidence does not separate the hypotheses
- Propose the smallest reversible mitigation with dry-run output, blast radius and rollback
- Require human approval unless this incident type has earned autonomy on verified past cases
- Check for concurrent responders or actions before acting
- After the fix, stop editing; clear backlog and bad records and verify under live load
- Look for a second cause before closing

Done when: The user-facing indicator is back within target under live traffic, backlog and bad data are cleared, the cause is supported by cited telemetry, every action is logged with its approver, and follow-ups are filed.

## Best sources

- [Migrating Code At Scale With LLMs At Google](https://arxiv.org/html/2504.09691v1): Most detailed industrial migration pipeline, with validator order and LLM versus human shares
- [Accelerating Large-Scale Test Migration with LLMs (Airbnb)](https://airbnb.tech/infrastructure/accelerating-large-scale-test-migration-with-llms/): Concrete state machine, retry data and long-tail method
- [Background Coding Agents, Honk Part 3 (Spotify)](https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3): Verifier, stop hook and judge design from production use
- [Update from Hell (DepBench)](https://arxiv.org/html/2608.30300v3): Measured agent limits on real breaking upgrades, with a failure taxonomy
- [AI Engineering for Reliable Operations (Google SRE)](https://sre.google/resources/practices-and-processes/ai-engineering-reliable-operations/): Autonomy levels and actuation safety controls from a production operator
- [Incident-Arena](https://arxiv.org/html/2610.00648): Shows why correct fixes still fail to restore service
- [How I dropped our production database](https://aishippingblog.com/p/how-i-dropped-our-production-database): First-person postmortem of an agent-run terraform destroy, with preventive changes
- [claude-code-action security.md](https://github.com/anthropics/claude-code-action/blob/main/docs/security.md): Official defaults, risky inputs and safe patterns for CI agents
- [From Black Box to Blueprint](https://martinfowler.com/articles/black-box-to-blueprint.html): Legacy reverse engineering: thin slices, lineage and two independent sources per hypothesis; a pilot with no accuracy metrics
- [How AI helps break the cost barrier to COBOL modernization (Anthropic)](https://claude.com/blog/how-ai-helps-break-cost-barrier-cobol-modernization): Vendor source for tests-first, component-by-component, side-by-side migration; gives no parity tolerances or cutover criteria

## Not found or not confirmed

- Amazon's 4,500 developer-years, $260M and 79% unedited-review figures: they appeared in search excerpts of AWS posts, but the one AWS page I opened returned no article body. Excerpts describe the first two as estimates. Not used as findings.
- Independent, controlled measurement of time saved in any large industrial migration; the Google figures are developer or tech-lead estimates
- Quantified DORA effect sizes for 2025: the DORA page I opened says AI raises throughput, often at the cost of stability on weak foundations, but gives no numbers
- Numeric promotion thresholds for moving an SRE agent to higher autonomy; Google publishes none
- Measured effectiveness of CI docs-drift gates
- Quantitative accuracy or parity results for AI-assisted COBOL or mainframe modernization
- Thoughtworks CodeConcise figures and the article 'Legacy Modernization meets GenAI': seen only in search results, not opened
- PocketOS, Replit/SaaStr and Supabase database-loss incidents: seen only in secondary search summaries, not verified
- The full wording of the stale-instruction fix sentence; only its opening and a paraphrase were retrieved (see Section 4 of arXiv 2610.30571)
- The later parts of the SRE-Marathon, BBCFixer and infrastructure co-modification papers, which were cut off in retrieval

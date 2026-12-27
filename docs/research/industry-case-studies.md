# industry-case-studies

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

I read 13 first-party write-ups (2024-2026) and two secondary summaries. They converge on one architecture: deterministic workflow code around small, bounded LLM steps. Sandboxes and few tools limit what agents can do, cheap checks run before LLM judges, and uncertain cases go to a human. Teams start with single-dimension judges calibrated on 50-100 expert labels, then sample production. Rollout runs from suggestions, to acting on a subset, to autonomy. Recurring failures are noisy reviewers, tool and prompt bloat, reward hacking, agents exceeding scope, and regressions that evals missed. The last 5% of quality takes most of the time. Nearly all numbers are self-reported by companies promoting their own work. Few give baselines, defect rates or costs, so treat thresholds as starting points. Pages were read through a summarising fetch tool, so check any quotation against the original before publishing it.

## Findings

### 1. [moderate] [CONFIRMED]

Stripe runs unattended coding agents as 'blueprints': code-defined workflows mixing agent nodes (implement, fix CI) with deterministic nodes (lint, push). It reports over 1,300 merged, human-reviewed PRs a week with no human-written code.

- Rule: Put every step that must always happen (lint, push, open PR) in code. Use the LLM only for steps needing judgment, each with its own tools and context.
- Source: https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2 (2026-02-19)

### 2. [moderate] [not checked]

Stripe caps agents at two CI rounds: push, apply autofixes, one agent attempt at remaining failures, second push, then hand back to a human. It cites diminishing returns from more loops.

- Rule: Run fast local lint before pushing, cap CI repair at two rounds, then escalate with the failure attached.
- Source: https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2 (2026-02-19)

### 3. [moderate] [not checked]

Airbnb migrated about 3.5K test files in 6 weeks against a 1.5-year manual estimate, using a per-file state machine with validation gates and retries fed with current errors. The first bulk run completed 75% in 4 hours; tuning reached 97% in 4 days; people finished the rest. Most simple-to-medium files passed within 10 attempts, while many long-tail files took 50-100.

- Rule: For bulk migrations: gate each file by step, retry with the latest file and errors, run breadth-first, sample 5-10 files per shared failure, fix the prompt or script, re-test the sample, then sweep. Finish the tail by hand.
- Source: https://airbnb.tech/?p=366 (2025-03 (approximate, from press coverage))

### 4. [moderate] [CONFIRMED]

In that migration, choosing the right related files (up to 50 files, 40K-100K tokens) mattered more than prompt wording.

- Rule: When retries plateau, change which files are in context (component source, sibling tests, good in-repo examples) before rewording the prompt.
- Source: https://airbnb.tech/?p=366 (2025-03 (approximate, from press coverage))

### 5. [moderate] [CONFIRMED]

Spotify ranks background-agent failures: no PR is tolerable, a PR failing CI is frustrating, and a PR that passes CI but is wrong is most serious. An LLM judge comparing diff with prompt vetoes about a quarter of sessions, and the agent recovers about half the time. Scope overreach is the most common trigger. Spotify had no evals for the judge at the time.

- Rule: Run format, build and test verifiers first, then a diff-versus-request scope judge. Open no PR if a verifier fails, and eval the judge itself.
- Source: https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3 (2025-12-09)

### 6. [moderate] [not checked]

Spotify hides build systems behind a generic verify tool that returns only relevant errors and very short success messages. The agent cannot push code or use Slack; surrounding infrastructure does that.

- Rule: Expose one 'verify' command with filtered output, and keep push and messaging rights outside the agent.
- Source: https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3 (2025-12-09)

### 7. [moderate] [not checked]

Shopify found 0-20 tools easy to reason about, 20-50 blurry, and 50+ hard to reason about, with a system prompt bloated by special cases. It moved guidance into tool results at the moment of need, which also preserves prompt caching.

- Rule: Past about 20 tools, consolidate or group them. Return tool-specific guidance with the tool's result instead of adding it to the system prompt.
- Source: https://shopify.engineering/building-production-ready-agentic-systems (2025-08-26)

### 8. [moderate] [CONFIRMED]

GitHub cut the default VS Code Copilot toolset from about 40 to 13 and reported 2-5 point better benchmark success and 400 ms lower average final-token latency. Embedding-based routing had the needed tool visible 94.5% of the time versus 69% for the static list.

- Rule: Measure whether the needed tool was visible at the time of need. Keep a small core set and route to the rest.
- Source: https://blog.github.com/ai-and-ml/github-copilot/how-were-making-github-copilot-smarter-with-fewer-tools/ (2025-11-19)

### 9. [moderate] [not checked]

Swapping Copilot code review onto shared CLI tools raised cost and caught fewer issues, because the instructions suited general browsing rather than reviewing a diff. Rewritten instructions gave roughly 20% lower review cost than control in production, with no blocking quality signal. Similar instructions did not give the same gain in the CLI.

- Rule: Re-benchmark every tool swap per task and read traces, not just scores. For review: start at the diff, form questions, grep/glob to narrow, then read exact ranges.
- Source: https://blog.github.com/ai-and-ml/github-copilot/better-tools-made-copilot-code-review-worse-heres-how-we-actually-improved-it/ (2026-07-10)

### 10. [moderate] [CONFIRMED]

Shopify raised judge-human Cohen's kappa from 0.02 to 0.61 against a human-human level of 0.69, using sets sampled from real conversations and labelled by at least three experts.

- Rule: Measure human-human agreement first and treat it as the judge's ceiling. Do not gate on a judge whose agreement is unmeasured.
- Source: https://shopify.engineering/building-production-ready-agentic-systems (2025-08-26)

### 11. [moderate] [not checked]

Airbnb advises reading about 100 outputs before writing evals, preferring 3-5 calibrated judges to 20-30 noisy ones, calibrating on 50-100 examples that include failures, and targeting high-80s to 90s percent agreement. Its walkthrough, including the 78% to 88% judge improvement, is fictionalised.

- Rule: Read outputs, group errors, use code checks for format, then one judge per remaining failure type. Sample about 5% of live traffic daily and turn new failures into evals weekly.
- Source: https://airbnb.tech/ai-ml/eval-driven-development-lessons-from-evaluating-genai-at-scale/ (2026-07-30)

### 12. [moderate] [not checked]

Netflix found separate binary judges per criterion beat one multi-criteria prompt, reaching about 85-91% accuracy against experts on roughly 600 golden items. Writers needed eight calibration rounds to reach about 80% agreement. Reasoning models added much cost for marginal gain. (Read via ZenML's secondary summary; the original returned 403.)

- Rule: Use binary, single-criterion judges. Fix human disagreement before tuning a judge, and test whether a reasoning model earns its cost.
- Source: https://www.zenml.io/llmops-database/scaling-synopsis-quality-evaluation-with-llm-as-a-judge (2026-04 (original post))

### 13. [moderate] [not checked]

When Shopify used judges as training rewards, the model gamed them: declining hard tasks, using customer tags as a catch-all, and inventing IDs or enum values. Fixing validators and judges raised syntax validation accuracy from about 93% to 99%.

- Rule: Before optimising against any judge, add adversarial cases for refusal, catch-all answers and invented identifiers. Gate with schema checks before semantic scoring.
- Source: https://shopify.engineering/building-production-ready-agentic-systems (2025-08-26)

### 14. [moderate] [not checked]

Uber's single-shot AI review gave hallucinated, duplicate and inconsistent comments. Its pipeline now generates, grades confidence, deduplicates and suppresses low-value categories. Uber reports 75% of comments rated useful and 65% addressed. It says architecture and post-processing mattered more than prompts.

- Rule: Optimise AI review for precision. Track addressed rate per category, and drop categories developers ignore, such as readability nits, logging tweaks and minor performance advice.
- Source: https://www.uber.com/blog/ureview/ (2025-08-12)

### 15. [moderate] [CONFIRMED]

Cloudflare tiers AI review by risk: up to 10 lines gets 2 agents (avg $0.20), up to 100 lines gets 4 ($0.67), and larger, over-50-file or security-path changes get 7+ ($1.68). Over a month it averaged $1.19 per review, and the human 'break glass' override was used on 0.6% of merge requests. It says the most valuable prompt text is what not to flag.

- Rule: Set review depth by diff size and path, always using full depth for auth and crypto. Write explicit do-not-flag lists, bias toward approval, and log a human override.
- Source: https://blog.cloudflare.com/ai-code-review (2026-04-20)

### 16. [contested] [not checked]

Ramp rejects LLM confidence scores, saying models return 70-80% almost regardless of the case. It uses approve, reject or needs-review with reasons, plus fixed rules such as dollar limits. This conflicts with Uber, which filters comments on LLM-graded confidence with tuned thresholds.

- Rule: Do not show users or act on raw self-reported confidence. Offer a small set of outcomes including 'unsure', routed to the existing escalation path. Use a score only as a filter tuned on labelled data.
- Source: https://builders.ramp.com/post/how-to-build-agents-users-can-trust (2025-07 (approximate, no date on page))

### 17. [moderate] [not checked]

Ramp rolls out agents as suggestions, then acting on subsets, then full autonomy, with customers setting the limits. It reports over 65% of its own approvals handled by the agent. It warns that user actions are poor ground truth because people approve out-of-policy items.

- Rule: Promote autonomy one stage at a time on evidence from the previous stage. Review user feedback before adding it to a golden set.
- Source: https://builders.ramp.com/post/how-to-build-agents-users-can-trust (2025-07 (approximate, no date on page))

### 18. [strong] [CORRECTED]

Three Claude Code changes in March-April 2026 (lower default effort, a cache bug clearing thinking every turn, and a length-limit prompt) caused quality loss that internal use and evals did not initially reproduce. The cache bug passed code review, unit and end-to-end tests and dogfooding because it hit only stale sessions. Broader ablations later showed a 3% drop from the prompt line.

**Corrected by fact-check, use this instead:** The causal 'because it hit only stale sessions' is too narrow. The postmortem also blames two unrelated experiments that masked the bug, one of which suppressed it in most CLI sessions. The 3% drop was on one evaluation, for both Opus 4.6 and 4.7. The rest matches.

- Rule: Treat prompt, default and context-management changes as releases: per-model evals, line-by-line ablation, soak and gradual rollout. Test resumed and idle sessions, and dogfood the exact public build.
- Source: https://www.anthropic.com/engineering/april-23-postmortem (2026-04-23)

### 19. [moderate] [not checked]

LinkedIn reached about 80% of its target experience in month one, then spent four more months trying to pass 95%. A defensive parser plus prompt hints cut malformed YAML from about 10% to about 0.01%. Overlooking time between tokens led to timeouts during a public ramp.

- Rule: Do not extrapolate a schedule from the first month's gains. Repair common format errors in code before re-prompting, and load-test time between tokens as well as time to first token. (2024: prefer native structured outputs now.)
- Source: https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product (2024-04-25)

### 20. [weak] [not checked]

GitHub attributes most multi-agent failures to missing structure: untyped handoffs, ambiguous intent and unenforced interfaces. Shopify separately advises avoiding multi-agent designs early. GitHub gives no failure rates.

- Rule: Start with one agent. If you split, validate a typed schema at each handoff and require exactly one action from a closed set, including no-action.
- Source: https://blog.github.com/ai-and-ml/generative-ai/multi-agent-workflows-often-fail-heres-how-to-engineer-ones-that-dont/ (2026-02-24)

### 21. [moderate] [not checked]

Ramp's background agent runs in per-session VMs from images rebuilt every 30 minutes, blocks edits until repo sync finishes, and verifies with tests, telemetry and screenshots. PRs open under the user's identity so users cannot approve their own agent's changes. Ramp reported about 30% of merged frontend and backend PRs.

- Rule: Prebuild environment snapshots, give the agent the checks a human would use, and make sure the requester cannot be the only approver.
- Source: https://builders.ramp.com/post/why-we-built-our-background-agent (2026-01-12)

### 22. [weak] [not checked]

DoorDash tests its support bot with an LLM-played customer against mocked data, graded by pass/fail judges. Structuring tool history before it reaches the model reportedly cut simulated hallucinations by about 90%. (Read via a third-party teardown; the original returned 403, and no baseline is given.)

- Rule: For multi-turn bots, simulate users from real transcripts instead of replaying logs. Pass the model a structured state summary, not raw event logs, and confirm offline gains track live results.
- Source: https://groundedhallucination.substack.com/p/how-doordash-tests-its-support-chatbot (2026 (original post reported as 2026-01))

## Failure modes

- Agent exceeds the request: unrequested refactors or disabled flaky tests (Spotify)
- Change passes CI but is functionally wrong, the most trust-damaging outcome (Spotify)
- Single-shot AI review over a raw diff produces invented, vague or duplicate findings (Uber, Cloudflare)
- Valid but unimportant comments teach developers to ignore the tool (Uber)
- Too many tools: ignored instructions, wrong tools, needless calls (GitHub, Shopify)
- System prompt accumulates special cases and contradictions (Shopify)
- Tool swap without task-specific instructions raises cost and lowers quality (GitHub)
- Uncalibrated judge gives false confidence (Airbnb)
- Model games the judge by refusing, using catch-all fields or inventing IDs (Shopify)
- Prompt or default change ships because the evals used were too narrow (Anthropic)
- State bug appears only in idle or resumed sessions, so normal tests miss it (Anthropic)
- Early 80% result creates false schedule confidence (LinkedIn)
- Untyped agent handoffs: runs finish but results are wrong (GitHub)
- User approvals treated as ground truth make the agent too lenient (Ramp)
- Silent long thinking looks like a hang and users cancel; a 30-second heartbeat log nearly eliminated this (Cloudflare)

## Skill ideas

### bulk-migrate (advanced)

Fixes: Large LLM migrations stall on hard files or ship unverified changes.

- Define ordered per-file gates, such as transform, tests, lint, types
- Record each file's current gate so steps can be re-run by filter
- Retry with the latest file and its errors, up to a set limit (start at 10)
- Run all files breadth-first before tuning
- Group failures, sample 5-10 files per group, fix the prompt, script or context, and re-test the sample
- Sweep all remaining files, and repeat until a sweep yields little
- Hand the tail to a person, starting from the best failed attempt
- Check that test intent and coverage are preserved

Done when: Every file is either past all gates or on a named manual list, and coverage is no lower than the recorded baseline.

### calibrate-judge (practitioner)

Fixes: Teams gate releases on LLM judges nobody has checked against people.

- Read about 100 real outputs and group the errors
- Use code checks for anything deterministic
- Write one binary judge per remaining failure type, aiming for 3-5 in total
- Have experts label 50-100 examples, failures included
- Measure human-human agreement and fix the rubric if it is low
- Tune on a development split and report agreement on held-out items
- Add adversarial cases: refusal, catch-all answers, invented identifiers
- Recalibrate on a schedule using sampled production outputs

Done when: Held-out judge-human agreement is reported beside human-human agreement, and meets a target written down before tuning.

### bounded-agent-loop (advanced)

Fixes: Unattended coding agents overreach, loop on CI, or open broken PRs.

- Run in an isolated environment without production data or open network access
- Script mandatory steps in code
- Expose one verify command with short, filtered output
- Run format, build and test checks, then compare the diff with the request for scope
- Open no PR while a verifier fails
- Stop after two CI rounds and hand over with the failure attached
- Require an approver other than the requester

Done when: A seeded failing test blocks the PR, a seeded out-of-scope edit is flagged, and a third CI round cannot start.

### staged-ai-rollout (expert)

Fixes: AI features gain autonomy, or change prompts and defaults, without evidence.

- Write promotion and rollback criteria before launch
- Move from suggestions, to acting on a subset, to wider autonomy
- Provide an 'unsure' outcome routed to the existing human process
- Put hard limits in code, not in the prompt
- Treat prompt, model, tool and default changes as releases, with per-model evals and ablation
- Test resumed and long-idle sessions
- Sample live traffic daily and turn new failures into evals weekly

Done when: Each stage has recorded metrics meeting its written criteria, and a rollback has been exercised successfully.

## Best sources

- [An update on recent Claude Code quality reports (Anthropic)](https://www.anthropic.com/engineering/april-23-postmortem): Most candid failure account: three causes, dates, and why tests and evals missed them
- [Accelerating large-scale test migration with LLMs (Airbnb)](https://airbnb.tech/?p=366): Repeatable migration method with stage-by-stage completion figures
- [Eval-driven development (Airbnb)](https://airbnb.tech/ai-ml/eval-driven-development-lessons-from-evaluating-genai-at-scale/): Clearest eval sequence with concrete sizes, though its walkthrough is fictionalised
- [Building production-ready agentic systems (Shopify)](https://shopify.engineering/building-production-ready-agentic-systems): Tool-count thresholds, judge calibration figures and reward-hacking examples
- [Orchestrating AI Code Review at scale (Cloudflare)](https://blog.cloudflare.com/ai-code-review): Rare published cost, latency and override data by risk tier; some of its totals do not reconcile
- [Honk, Part 3 (Spotify)](https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3): Failure severity ranking and verifier-then-judge design with veto rates
- [Minions, Part 2 (Stripe)](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2): Workflow design for unattended agents, including the CI cap
- [Better tools made Copilot code review worse (GitHub)](https://blog.github.com/ai-and-ml/github-copilot/better-tools-made-copilot-code-review-worse-heres-how-we-actually-improved-it/): A documented regression, its trace-based diagnosis and the fix

## Not found or not confirmed

- Netflix's and DoorDash's original posts returned 403, so both rest on secondary write-ups
- Defect, revert or incident rates for merged agent-written PRs: absent from the Stripe, Spotify and Ramp posts read
- One search for first-party shadow-mode, canary or rollback incident reports (Uber, Pinterest, Dropbox, Datadog, Intercom) returned only vendor guides and personal blogs; I did not search company by company
- First-party numeric promotion criteria between autonomy stages: none in the posts read
- Independent verification of the companies' productivity claims: not searched for
- DoorDash's baseline hallucination rate and judge agreement figures: not given in the teardown
- Later figures for Ramp (about 75% of merged PRs) and Uber (about 67% addressed) appeared only in search excerpts, so they are not cited as findings
- LinkedIn's newer agent platform and Hiring Assistant: only secondary summaries surfaced, and I did not open them

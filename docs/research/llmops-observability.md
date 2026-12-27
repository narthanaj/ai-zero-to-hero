# llmops-observability

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Evidence is strongest on release discipline. Two Anthropic postmortems and OpenAI's sycophancy postmortem show green evals and A/B tests missing real regressions; user reports or tester unease carried the signal. Treat prompt, effort default, context pruning, routing and model ID as releases, each with its own canary, soak and rollback.

OTel GenAI conventions are still "Development" as of Dec 2026. They moved to their own repo, and v0.1.0 (Nov 21, 2026) broke metric and attribute names, so pin the version. Content capture is off by default, and summing usage over all spans double-counts.

Model migration is recurring work: Anthropic gives at least 60 days' notice, and OpenAI's 6-month GA minimum has listed exceptions. Changing only the model ID can cause 400s or silently lower the effort level.

For cost, enforce limits inside the loop; alerts are not limits. Google's MLOps levels fit trained models; applying them to LLM apps is my extrapolation.

Caveats: most pages were read through a summarizing fetcher, so re-check quotes before publishing. The ML Test Score PDF was unreadable. Vendor postmortems are self-reported.

## Findings

### 1. [strong] [CONFIRMED]

Anthropic's April 2026 Claude Code postmortem traced perceived degradation to three non-weight changes: default effort lowered high to medium (Mar 4-Apr 7), a caching bug that dropped old thinking every turn (Mar 26-Apr 10), and a verbosity line in the system prompt (Apr 16-20). Staggered changes hitting different traffic looked like broad, inconsistent degradation.

- Rule: Put prompts, effort and sampling defaults, context pruning, tool schemas and routing under the same versioned release process as code. Log a release ID for each on every trace, and ship one at a time.
- Source: https://www.anthropic.com/engineering/april-23-postmortem (2026-04-23)

### 2. [strong] [CONFIRMED]

The verbosity prompt line passed weeks of internal testing with no regressions in the evals run. Later line-by-line ablation on a broader suite showed a 3% drop for two models.

- Rule: For each system prompt change, run a broad eval suite per served model and ablate the added lines individually. Gate model-specific wording to its target model.
- Source: https://www.anthropic.com/engineering/april-23-postmortem (2026-04-23)

### 3. [strong] [not checked]

The caching bug passed code review, unit and end-to-end tests, automated verification and dogfooding, because it arose only in stale sessions. Root cause took over a week, hindered by two unrelated experiments.

- Rule: Add tests for long, idle-then-resumed and compacted sessions. Provide a way to disable all experiments when reproducing a quality report, and have staff use the exact public build.
- Source: https://www.anthropic.com/engineering/april-23-postmortem (2026-04-23)

### 4. [strong] [not checked]

In Anthropic's 2025 incident, a context-window routing error grew from 0.8% to 16% of Sonnet 4 requests at peak after a load-balancing change. Sticky routing concentrated harm on some users. Evals missed the degradation, partly because the model often recovers from isolated mistakes.

- Rule: Run quality evals continuously against the real production path, not only a staging endpoint. Slice quality by route, region, platform and user, and overlay infrastructure changes on complaint-rate charts.
- Source: https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues (2025-09)

### 5. [strong] [not checked]

OpenAI shipped a sycophantic GPT-4o update although some expert testers said it felt slightly off. Offline evals looked good and A/B users seemed to like it, but no deployment eval tracked sycophancy. Prompt mitigation came first; full reversion took about 24 hours.

- Rule: Make behavioural concerns launch-blocking even when metrics are green. Require a written resolution of each qualitative objection. Prepare a fast prompt mitigation and a rehearsed full rollback separately.
- Source: https://openai.com/index/expanding-on-sycophancy/ (2025-05-02)

### 6. [strong] [not checked]

Google SRE advises one canary at a time, a concurrent control group instead of before/after comparison (time is a major source of metric change), perhaps no more than a dozen metrics, and metric windows no longer than the canary.

- Rule: Split traffic concurrently, choose a few user-visible metrics up front, include a peak-load period, and never overlap a prompt canary with a model canary. For agents, run at least as long as one full task or session (my extension of the guide's batch-system advice).
- Source: https://sre.google/workbook/canarying-releases/ (undated (SRE Workbook))

### 7. [strong] [not checked]

OTel GenAI conventions have moved out of core semconv to their own repository, and the inference spans, metrics and events are still marked Development. The stabilization issue opened Sep 11, 2026 has no target date.

- Rule: Do not code against the old opentelemetry.io GenAI pages. Keep attribute names in one adapter, record the schema version, and plan for renames.
- Source: https://github.com/open-telemetry/semantic-conventions-genai/issues/511 (2026-09-11, updated 2026-11-02)

### 8. [strong] [CONFIRMED]

v0.1.0, the repo's first release, broke names: gen_ai.client.token.usage was replaced by separate input/output metrics, cache_creation became cache_write, operation.duration split per operation, and invoke_workflow folded into the internal invoke_agent span.

- Rule: Before upgrading instrumentation, search dashboards, alerts and cost queries for old names. Dual-query or map names in the collector during the change, and confirm no panel silently goes empty.
- Source: https://github.com/open-telemetry/semantic-conventions-genai/releases (2026-11-21)

### 9. [strong] [not checked]

Agent and inference spans can report the same tokens: in the docs' worked example the true total is 200, but summing every span gives 400. Cache and reasoning counts are subsets of input/output. Metrics are preferred for totals because trace sampling does not affect them.

- Rule: Compute cost from unsampled usage counters, never from sampled traces or per-operation histograms. If using spans, filter by gen_ai.operation.name. Reconcile against the provider invoice.
- Source: https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md (accessed 2026-12-26)

### 10. [strong] [not checked]

Prompt and output content SHOULD NOT be captured by default. Where volume or sensitive data is a concern, the guidance is to store content externally and put references on spans, allowing separate access controls. A configured upload hook should run regardless of span sampling.

- Rule: Default to no content. In production, upload redacted content to an access-controlled store with retention limits, and link it by *_ref. Verify that content is actually absent from exported spans.
- Source: https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md (accessed 2026-12-26)

### 11. [strong] [not checked]

Head sampling cannot guarantee keeping error traces because it decides before seeing the whole trace. Tail sampling can select on errors, latency or attributes, but needs stateful, possibly large infrastructure.

- Rule: At low volume, keep all traces. When volume forces sampling, tail-sample to keep errors, slow or costly runs, negative feedback and new releases, plus a random baseline. The random baseline is needed for unbiased quality estimates (my inference).
- Source: https://opentelemetry.io/docs/concepts/sampling/ (undated)

### 12. [strong] [CONFIRMED]

Anthropic gives at least 60 days' notice for publicly released models, and requests to retired models fail with a 404. Bedrock and Google-managed Vertex set their own dates. Claude Opus 4.5 retires Jan 22, 2027 on Anthropic-operated platforms.

- Rule: Keep a model inventory (ID, platform, owner, retirement date), check it on a schedule, and keep migration lead time under 60 days. Export the usage CSV by API key and model to find forgotten callers.
- Source: https://platform.claude.com/docs/en/about-claude/model-deprecations (accessed 2026-12-26)

### 13. [strong] [CONFIRMED]

OpenAI states a 6-month minimum for GA models, 3 months for specialized variants, and as little as about 2 weeks for previews. Yet gpt-4o and gpt-4.1 are listed with a 3-month gap (Oct 14, 2026 to Jan 14, 2027). The Evals platform and reusable prompts shut down Nov 30, 2026.

- Rule: Do not depend on preview models without a fallback. Track the exact ID, since dates differ within a family. Keep prompts, eval datasets and graders in your own repository, not only in a vendor console.
- Source: https://developers.openai.com/api/docs/deprecations (accessed 2026-12-26)

### 14. [strong] [CONFIRMED]

Changing only the model ID can break requests or alter behaviour silently. For Opus 5.6, forced tool_choice or disabled thinking can return 400 depending on the source model, default effort drops from high to medium versus several older models, and text can take up to about 35% more tokens versus Opus 4.6 and earlier.

- Rule: Migrate in order: read the guide for your exact source model, fix request-shape errors, set effort explicitly, recount tokens and max_tokens, sweep effort on your evals, re-tune prompts, then canary. Compare cost per completed task, not price per token.
- Source: https://platform.claude.com/docs/en/models/opus-5-6/migration-guide (accessed 2026-12-26)

### 15. [moderate] [not checked]

Between the March and June 2023 versions, GPT-4 accuracy on a prime/composite task fell from 84% to 51%, while it improved on multi-hop questions. This is old evidence on narrow tasks, and the abstract attributes part of the fall to reduced chain-of-thought compliance.

- Rule: Pin dated snapshots where offered and run a fixed canary eval set on a schedule, even with no deploys. Do not cite this as proof that current models get worse over time.
- Source: https://arxiv.org/abs/2307.09009 (2023-10-31 (v3))

### 16. [strong] [CONFIRMED]

On Claude, cache writes cost 1.25x (5 min) or 2x (1 h) base input, and reads 0.1x or lower by model. A timestamp at the breakpoint means paying for writes with no reads. Prefixes that are too short are silently uncached. input_tokens excludes cached tokens, unlike the OTel attribute, which includes them.

- Rule: Order content tools, system, messages with volatile data last. Alert on token-weighted hit rate = read / (read + write + input_tokens), and normalize provider fields before emitting OTel usage.
- Source: https://platform.claude.com/docs/en/build-with-claude/prompt-caching (accessed 2026-12-26)

### 17. [strong] [CONFIRMED]

The Message Batches API costs 50% less. Most batches finish within 1 hour, but unfinished requests expire after 24 hours and are not billed.

- Rule: Send scheduled evals, backfills and bulk labelling to batch. Handle the expired result type with resubmission, and use the 1-hour cache for shared context.
- Source: https://platform.claude.com/docs/en/build-with-claude/batch-processing (accessed 2026-12-26)

### 18. [moderate] [not checked]

An OpenClaw issue reported 761 and 1,384 API call entries within 60 seconds after idle timeouts, with the loop estimated at $20-30. The review found no cross-attempt timeout breaker. Counts are from the reporter's logs and were not reproduced; a breaker fix was merged.

- Rule: Enforce run-wide limits on attempts, turns, tokens and money, checked before each call and shared by sub-agents and retries. The counter must live outside the per-attempt wrapper. The reporter suggested 3-5 retries plus exponential backoff.
- Source: https://github.com/openclaw/openclaw/issues/76293 (2026-05-03 (closed))

### 19. [moderate] [not checked]

IAL-Scan evaluated 6,549 agent repositories and manually confirmed 68 infinite-agentic-loop failures in 47 projects (91.9% precision). The abstract gives no recall figure, so prevalence is a lower bound at best.

- Rule: In review, trace every feedback path (model, tool, handoff, framework retry) and name the hard bound that stops it. A prompt instruction to stop is not a bound.
- Source: https://arxiv.org/abs/2607.01641 (2026-07)

### 20. [strong] [CORRECTED]

Google SRE's multiwindow burn-rate starting points for a 99.9% SLO: page at 14.4x over 1h/5m and 6x over 6h/30m; ticket at 1x over 3d/6h. At 10 requests per hour, one failure is a 1,000x burn rate and pages immediately.

**Corrected by fact-check, use this instead:** The window table is confirmed. The workbook does print '1,000x', but this looks like an error in the source: a 10% hourly error rate against a 0.1% budget is 100x, and the workbook's own 13.9% of the 30-day budget equals 100/720. Write 'a 100x burn rate (the workbook prints 1,000x), about 13.9% of the 30-day budget'. It still pages, since 100x exceeds 14.4x.

- Rule: Use burn-rate paging for availability and latency. For low-traffic AI features, lengthen windows, combine services or lower the SLO. Send noisy judge-score drops to a ticket or review queue unless validated (my inference).
- Source: https://sre.google/workbook/alerting-on-slos/ (undated (SRE Workbook))

### 21. [moderate] [not checked]

In interviews with 18 ML engineers, false-positive data alerts were the most discussed data-error pain point and led to silenced alerts; none had solved alert tuning. Teams kept an older or simpler model ready, and added live failures to validation sets.

- Rule: Alert on outcome degradation, and use input drift as a diagnostic. Keep a tested fallback model warm. Review failed production cases on a regular cadence (one team did so weekly) and promote them to versioned evals.
- Source: https://arxiv.org/html/2209.09125v1 (2022-09)

### 22. [strong] [not checked]

Google's MLOps levels: 0 is manual, 1 automates the training pipeline for continuous training with data and model validation, 2 adds CI/CD of the pipeline itself. Level 1 suits new data better than new ML ideas. Validation includes beating the current model and consistency across data segments.

- Rule: Choose a level by need: move to 1 when data changes force retraining, and to 2 when you manage many pipelines or change them often. If you only call a hosted model, skip continuous training and invest in eval-gated CI/CD and monitoring (my extrapolation).
- Source: https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning (date not shown in fetched content)

## Failure modes

- Green evals treated as proof of safety: Anthropic (2025, 2026) and OpenAI (2025) all shipped regressions their evals missed.
- Overlapping releases or experiments make a regression look like random noise and slow reproduction.
- Only code is versioned, so a prompt, effort default or routing change cannot be tied to a quality drop.
- Token cost double-counted by summing agent and inference spans, or undercounted from sampled traces.
- Dashboards go silently empty after a GenAI semconv rename.
- Raw prompts and personal data exported to a tracing vendor because content capture was enabled in production.
- Model ID swapped without reading the migration guide: 400 errors, lower default effort, truncated output or higher token counts.
- Retirement dates assumed identical across the first-party API, Bedrock and Vertex.
- Prompts or evals stored only in a vendor platform that is later shut down.
- Budget alert mistaken for a limit; a per-attempt counter resets on every retry.
- Timestamp or unstable JSON key order in the cached prefix: write premium paid with no reads.
- Before/after comparison used as a canary, confounded by time-of-week effects.
- Noisy drift alerts silenced, hiding real drops.
- Rollback restores the prompt but not the paired model, tool schema or stored conversation state (inference, not from a cited incident).

## Skill ideas

### instrument-llm-app (practitioner)

Fixes: Quality, cost and latency problems cannot be traced to a release, or telemetry leaks content and miscounts tokens.

- Check the current semantic-conventions-genai release and pin it; isolate attribute names in one adapter.
- Nest inference and tool spans under the agent span; avoid duplicate spans from overlapping instrumentations.
- Attach release IDs for prompt, model, effort, tool schema and code to every trace.
- Keep content capture off by default; if needed, redact, store externally and reference it.
- Compute cost from unsampled counters and normalize provider cache fields.
- Keep all traces until volume forces sampling; then tail-sample plus a random baseline.
- Link user feedback to the trace ID.

Done when: One real request yields a single connected trace with all release IDs; exported spans contain no prompt text; and computed tokens match the provider's reported usage for the same requests.

### release-ai-change (advanced)

Fixes: Prompt, model or config changes ship on green evals and degrade users without attribution or fast rollback.

- Bundle prompt, model ID, effort, tools and context policy as one immutable version.
- Write the blocking criteria and rollback triggers before seeing results.
- Run the broad suite on every served model; ablate added prompt lines; test resumed and long sessions.
- Record and resolve each qualitative tester objection.
- Canary one change at a time against a concurrent control, with a few user-visible metrics.
- Soak through peak load and at least one full session length.
- Rehearse rollback, including in-flight conversations.

Done when: The release record names the version, eval results per model, canary versus control figures, open objections (none unresolved) and a rollback that was actually executed in a test.

### migrate-model (practitioner)

Fixes: Retired models cause outages, and ID-only swaps cause errors, silent quality change or cost surprises.

- Inventory every model ID in code, config, stored jobs and provider usage exports.
- Look up the retirement date for the exact ID on the exact platform.
- Read the official guide for your source model; never rely on memory.
- Fix request-shape breaks and new stop reasons first.
- Set effort explicitly, recount tokens and revisit max_tokens.
- Baseline the old model on your evals while it still works, then sweep effort on the new one.
- Compare quality, latency and cost per completed task; canary, then remove the old ID.

Done when: No live caller uses the old ID in the provider usage export, the eval comparison is saved, and cutover finished before the retirement date.

### respond-to-ai-incident (expert)

Fixes: Vague quality complaints are dismissed as noise, or debugged before harm is contained.

- Contain first: stop runaway loops or revoke tool access, then roll back the newest suspect version.
- Build one timeline of model, prompt, config, routing, infrastructure and experiment changes against complaint rate.
- Slice by release, route, platform, session age and user before concluding it is random.
- Reproduce on the public build with experiments off.
- Assume more than one cause until each slice is explained.
- Convert the failure into an eval or test that fails on the bad version and passes on the fix.
- Audit every agent loop for a hard run-wide bound.

Done when: Each affected slice has a confirmed cause, the new test fails on the bad version and passes on the fixed one, and the postmortem states why existing evals missed it.

## Best sources

- [Anthropic: April 23, 2026 Claude Code postmortem](https://www.anthropic.com/engineering/april-23-postmortem): Best evidence that prompt and config changes need release discipline.
- [Anthropic: A postmortem of three recent issues](https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues): Shows serving and routing faults that evals missed, with percentages.
- [OpenAI: Expanding on sycophancy](https://openai.com/index/expanding-on-sycophancy/): Launch decision, qualitative signals and rollback timeline.
- [OpenTelemetry GenAI conventions README](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md): Current rules for content capture and token aggregation.
- [OpenTelemetry GenAI conventions releases](https://github.com/open-telemetry/semantic-conventions-genai/releases): Exact breaking renames in v0.1.0.
- [Google SRE Workbook: Canarying Releases](https://sre.google/workbook/canarying-releases/): Concrete canary design rules.
- [Claude model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations): Notice period, lifecycle terms and audit steps.
- [Operationalizing Machine Learning: An Interview Study](https://arxiv.org/html/2209.09125v1): Independent practitioner evidence on alerts, fallback and validation sets.
- [Google Cloud: MLOps continuous delivery and automation pipelines](https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning): Primary definition of MLOps levels 0-2.

## Not found or not confirmed

- ML Test Score rubric details (scoring, canary, rollback and staleness tests): the PDF text could not be extracted, so only the abstract's '28 tests' was seen.
- A first-party source for the widely repeated $47,000 LangChain agent loop; only secondary posts surfaced. Do not cite it as fact.
- Replit's own post on dev/prod database separation: the URL redirected and I did not open the target. The July 2025 deletion incident was seen only in search results, so it is not a finding.
- A target date for OTel GenAI stability.
- An evidence-based numeric threshold for LLM quality drift, canary percentage or soak time. Vendor suggestions exist but no independent validation was found.
- A published, authoritative LLMOps maturity model equivalent to Google's levels; I did not search for one specifically.
- The final part of the interview study, prompt caching page and parts of the Opus 5.6 checklist were not read because of truncation.

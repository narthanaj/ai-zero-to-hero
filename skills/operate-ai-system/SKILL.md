---
name: operate-ai-system
description: Make a live AI system observable, and find and fix its quality, cost and latency problems.
disable-model-invocation: true
argument-hint: "[symptom, or the system to instrument]"
---

# Operate an AI system

Outcome: any bad answer, slow request or cost jump can be traced to the version and path that caused it. This skill prevents two failures: dismissing user complaints because the evals are green, and trusting dashboards that miscount tokens or leak prompts.

**Short path.** For one known, reproducible problem with an obvious cause, fix it, add a test that fails without the fix, and stop; skip steps 1 to 5. If the change alters model behaviour, suggest `/release-ai-change`.

**Users are being harmed, money is running away, or quality dropped suddenly:** open [ai-incidents.md](references/ai-incidents.md) and follow it now. Return to step 1 afterwards. For an outage in ordinary software, suggest `/maintain-with-agents`.

**A specific cost or latency symptom:** do step 1, only the parts of step 2 needed to attribute it (token types or timings, route, release), step 5, then the step 4 cap. Offer the rest of steps 2 and 3 as follow-up, and record them as skipped with the reason.

Work read-only on production until the user approves a change. Ask before anything that raises spend, exports user content or alters live traffic.

## 1. Establish what can be seen today

Start from the release record, if one exists. Find every model call, including retries, sub-agents, scheduled jobs and gateway routes. Then pull a recent request and try to answer: which versions served it, which path it took, what it cost, and how the user reacted.

**Done when** there is a list of call sites, and each question is marked answerable or a gap.

## 2. Make one request fully traceable

Follow the project's existing tracing stack. Open [telemetry.md](references/telemetry.md) before adding or changing instrumentation. The parts most often missed:

- **Release IDs on every trace**: prompt, model ID as served, effort and sampling settings, tool schemas, context policy, route or provider, code version, and active experiments.
- **Content off by default.** If debugging needs it, store redacted content in an access-controlled store with a retention limit, and put only a reference on the span.
- **Tokens counted once.** Agent and model spans can report the same tokens. Take totals from unsampled usage counters.
- **Feedback joined to the trace ID.**

Test outside production with one capped request, using a tool if the system has any, and a second request made to fail. Plant a distinct marker in each place content can appear: prompt, tool argument, tool result, exception.

**Done when** each request yields one connected trace with all release IDs, a search of the exported data finds none of the markers, and computed tokens match the provider's reported usage. If it could not run, each unverified check is named.

## 3. Watch outcomes

Give each signal a response before creating it:

| Signal | Response |
|---|---|
| Errors, latency | Page on fast burn of the error budget |
| Spend rate | Page when projected spend would pass the agreed budget (judgement) |
| Task outcome: completion, escalation, retry, thumbs down | Alert, sliced |
| Judge score on sampled live traffic | Review queue or ticket, unless the judge is validated |
| Input drift | Diagnostic only; no alert |

- Slice by release, route, region, platform, session age and user. In one Anthropic incident, sticky routing concentrated a routing error on the same users, which an average can hide.
- Run a fixed eval set on a schedule through the real production path. Staging misses routing and provider faults. Agree its budget first and cap each run. Use a dedicated test tenant, stub or block tools with side effects, and tag the traffic so user metrics exclude it. If no suite exists, call `build-evals`.
- Read a random sample of traces regularly, not only flagged ones. Call `error-analysis` to turn failures into categories, then promote new ones to evals.

**Done when** each alert has an owner, an action and a synthetic breach that reached the owner, and the eval schedule and trace reading each have an owner. List anything missing with its reason: no alerting tool, no access, or the user declined.

## 4. Put hard limits on spend

An alert is not a limit. Enforce run-wide caps on attempts, turns, tokens and money in code, checked before each call and shared by retries and sub-agents. A counter inside the retried function resets on every retry.

**Done when** a stubbed model that never finishes is stopped by the cap, with retries and sub-agents counted, or each unbounded loop is reported to the user.

## 5. Fix the cost or latency problem

Skip this step if neither is a problem. Otherwise attribute before optimising: split by route, release and call type.

- **Cost**: open [cost.md](references/cost.md). Judge by run cost per successful task, since a cheaper model that needs retries can cost more.
- **Latency**: split p50 and p99 into queue, retrieval, time to first token, generation, tools and retries. Many sequential turns need fewer turns or parallel tools; slow first tokens point to prompt size, cache misses or queueing. If the context itself is too large, call `engineer-context`. For your own GPUs, suggest `/serve-model`.

Change one thing at a time and re-run the evals. Suggest `/release-ai-change` for the rollout, because a cost fix is also a quality change.

**Done when** before and after figures cover comparable traffic, with the eval result beside them, or the proposed change is written down with its expected saving marked unmeasured.

## Report

Give the user an **operations report**: what is now visible, evidence for each check above, limits in force, before and after figures, and what remains unobserved.

## Teach

Outside incidents only, just before showing the step 2 token check, ask once: "If you add up the tokens on every span in this trace, will you get the bill?" Reveal the answer with the reconciled figures. Skipping is free; on "just ship", ask nothing.

## Facts that change

Before relying on a telemetry name, cache rule, usage field or retry behaviour, open [current-facts.md](references/current-facts.md) and check its source live.

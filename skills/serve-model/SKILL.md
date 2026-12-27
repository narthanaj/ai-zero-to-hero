---
name: serve-model
description: Choose between a hosted model API and self-hosting, then benchmark it, route it and test its fallbacks.
disable-model-invocation: true
argument-hint: "[model or workload to serve]"
---

# Serve a model

Outcome: a serving choice backed by your own traffic and fallbacks seen working. This skill prevents self-hosting on hopeful utilisation, misleading throughput numbers, and fallbacks nobody has tested.

**Short path.** If no hard constraint rules out a hosted API and spend is too small to pay for running GPUs, use the API. Record why, set a timeout, one retry layer and a spend cap, and skip steps 2 to 4. Do step 5 only if there is a gateway, a second model or an uptime promise.

Before renting GPUs, load-testing a paid API or changing live traffic, state the maximum cost and ask the user. Load-test an isolated instance, never the one serving users.

## 1. Record constraints and traffic

- **Hard constraints**: data residency, custom weights, offline use. One can settle the choice without a cost case, unless a hosted option (regional endpoint, zero retention, hosted custom weights) already meets it.
- **Traffic**, from logs: mean and peak requests per second; input, cached and output tokens at p50 and p99; the share that could be batched.
- **Targets**: p99 time to first token (TTFT), p99 time per output token (TPOT), availability, quality bar.

Read the run record of a tuned model, if any. Without logs, estimate, and mark the decision **provisional**.

**Done when** each item is marked measured, estimated or not applicable.

## 2. Price both paths

Use the API price you would really pay, with measured cache hits, batch and committed discounts. Fix broken caching first.

```
self-host monthly = every reserved GPU hour, idle and redundant included
                    + operations labour + rework from lower quality
capacity          = requests/month the same fleet serves within targets
break-even use    = self-host monthly / (API cost per request x capacity)
expected use      = expected monthly requests / capacity
```

Capacity is an estimate until step 4 measures it. A fixed fleet sized for peak cannot average above mean / peak traffic.

- Break-even above 1, or expected use clearly below break-even: self-hosting loses on cost. Unless a hard constraint requires it, drop it now: run step 3 on hosted candidates only, then step 4's hosted branch.
- Close: vary GPU price, API discount and traffic. If a plausible change flips the answer, stay hosted, which is easier to undo (judgement).

In one single-developer case study, self-hosting cost 40% less than the cached API on shared GPUs and 44% more on dedicated ones.

**Done when** the record shows both costs with break-even and expected use, or the hard constraint that decided it.

## 3. Prove quality as served

Run the same task evals on each candidate through the endpoint you would ship: same quantization, chat template, sampling and gateway. If no eval exists, call `build-evals`.

Temperature 0 is not deterministic on a typical server, because batching changes with load. Use tolerant graders and repeated samples, not exact match.

**Done when** each candidate has a score against the quality bar, or the record says why not and the decision is provisional.

## 4. Test under load

Run the branch for each option still in contention.

**Hosted:** check peak requests and tokens per minute against account limits and measure p99 latency at a small capped rate.

**Self-hosted:** keep the project's engine. For a new deployment, compare vLLM and SGLang on your own traffic; no trustworthy independent ranking was found. Check that any other engine is still maintained. Open [benchmarking.md](references/benchmarking.md) before a load test or flag change. These fake a good result:

- Sending everything at once, or capping concurrency and ignoring the client's queue. Use finite arrival rates.
- Rerunning the same prompts against a warm prefix cache.
- Random prompts, not real lengths and shared prefixes.
- Quoting tokens/s without the latency targets.

Put measured capacity back into step 2 and decide again. If peak does not fit, tune or add replicas, reprice and retest, or tell the user that no tested option meets the targets and let them choose.

**Done when** each option has its result: self-hosted, a rate-versus-p99 table showing where a target first fails, with command, version and flags saved; hosted, p99 latency and account limits. Forecast peak fits, or the limit increase or user's choice is listed as open. If a test could not run, its figures stay marked estimated.

## 5. Route, and break it on purpose

Open [routing-and-fallback.md](references/routing-and-fallback.md) when adding a gateway or a fallback.

- One layer owns retries, with a cap on attempts and elapsed time.
- Pin provider, quantization, parameter support and data policy at the gateway.
- Treat a fallback as a different model: give it its own eval score, and check it accepts the same tools, schema and context length.
- Inject a rate limit, overload, timeout and mid-stream failure, against a stub or in staging.

**Done when** each fault reaches the expected route within the cap and every fallback has a passing score; or gaps are listed as untested; or there is no fallback and the record says what users see in an outage.

## 6. Hand over

Leave this **serving decision**. Engine, precision, routing and hardware changes can lower quality without an error. Suggest `/release-ai-change` for canary and rollback, and `/operate-ai-system` for ongoing evals through the production path.

```
Decision: hosted | self-hosted, final | provisional
Because: <hard constraint, or expected versus break-even use>
Costs: <API, self-host, what would flip it>
Quality: <score per candidate and fallback>
Load: <highest rate meeting targets, forecast peak, command>
Faults: <fault -> route seen, or untested and why>
Open: <limit increase, user choice, anything not checked>
Revisit when: <traffic, price or model change>
```

**Done when** every line is filled in or marked not applicable.

## Teach

Just before showing the step 2 result, ask once: "Averaged over a month, how busy would these GPUs be, and how busy must they be to beat the API?" Then reveal both. On "just ship", skip it.

## Facts that age

Before relying on an engine flag, metric name, gateway default or error code, open [current-facts.md](references/current-facts.md) and check its source.

# Cost

Open this when spend is too high, has jumped, or cannot be explained.

## 1. Attribute it

```
run cost per successful task =
  (all model calls, failed and retried ones included, + tools) / successful tasks
```

This excludes human review. To judge whether the use case still pays, call `choose-approach` for its full cost per verified success.

Split spend by route, release, tenant and call type, then by token type: uncached input, cache write, cache read, output. Reconcile with the provider's bill first (see [telemetry.md](telemetry.md)). If success is not measured, say so and report cost per attempt under that name.

A jump usually fits one of these:

| Pattern | Look at |
|---|---|
| More calls per task | Loops, stacked retries, a tool that keeps failing |
| Same calls, more input | Context growth, tool output size, new tool definitions |
| Input total flat, cost up | Cache hits lost |
| More output | Effort default, verbosity, model change |
| Every token count up, same text | New model's tokenizer |
| Traffic you cannot place | Forgotten job or leaked key: check usage by API key |

## 2. Stop the waste first

- **Loops.** Find every path that can feed itself (model, tool, handoff, framework retry) and name the hard bound on each.
- **Retries.** Count attempts per task across SDK, gateway and application, since layers multiply. Look for retries of errors that cannot clear, such as an exhausted spend cap. To redesign the retry policy, suggest `/ship-llm-feature`.

## 3. Repair the prompt cache

Caching fails silently, so find the release where cached tokens fell and compare the prefix before and after it. For prompt order, breakpoints and cache tests, suggest `/ship-llm-feature`. For session affinity across deployments, or separating tenants' caches when self-hosting, suggest `/serve-model`.

Watch the token-weighted hit rate, not the share of requests with a hit:

```
hit rate = cache_read / (cache_read + cache_write + uncached input)
```

Caching pays only when reads outweigh the write premium. For one prefix sent n times within its lifetime, compare `write multiplier + (n - 1) x read multiplier` with `n`. Take multipliers from [current-facts.md](current-facts.md), and redo this at each model change.

## 4. Then reduce the work

In rough order of risk to quality (judgement):

1. Move work nobody is waiting for (evals, backfills, bulk labelling) to a batch API. Handle expired items by resubmitting them.
2. Trim tool output and unused tools. Fetch large content by reference.
3. Replace a model call with code where the rule can be stated.
4. Lower effort or cap output length on routes whose evals hold. A tight cap can truncate, so watch stop reasons.
5. Route easy cases to a cheaper model. Score both models on the same tasks and compare run cost per successful task.

Swapping models resets more than price: token counts, effort defaults, cache rules and accepted parameters can all change. Read the migration guide for the exact source model, and set effort explicitly.

If the saving would come from self-hosting, compare with the cached and discounted API price at realistic utilisation, and suggest `/serve-model`.

## 5. Prove the saving

Compare concurrent traffic where possible, since the time of week shifts cost. Report run cost per successful task, eval result and latency together, with cache state noted: a fresh cache makes the first figures look worse.

Finish with a hard cap per run and a spend alert per route.

## Sources

The jump table and step order are this pack's synthesis (judgement).

- https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- https://developers.openai.com/api/docs/guides/prompt-caching
- https://platform.claude.com/docs/en/api/errors
- https://platform.claude.com/docs/en/build-with-claude/batch-processing
- https://arxiv.org/abs/2607.01641 (unbounded agent loops)
- https://github.com/openclaw/openclaw/issues/76293 (retry loop; reporter's own logs)
- https://sre.google/workbook/canarying-releases/

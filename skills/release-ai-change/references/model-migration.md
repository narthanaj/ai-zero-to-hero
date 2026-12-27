# Model migration

Open when the model ID, version, provider or hosting platform changes. Results go in the release record.

| Section | When, in SKILL.md |
|---|---|
| 1 to 3 | during step 1 |
| 4 | after the step 2 rules are agreed, on development cases; then freeze a new release ID and run the step 3 gate on held-out cases |
| 5 | steps 4 and 5 |
| Finish | step 6 |

An ID-only swap can fail loudly (400 errors) or quietly (lower default effort, more tokens, truncated output).

## 1. Find every caller

- Search code, config, environment variables, stored jobs, prompts kept as data, eval judges and fallback lists for the old ID, including undated aliases.
- Ask the user for the provider's usage export by API key and model. It finds callers the repo does not.
- Look up the retirement date for the **exact ID on the exact platform**. Dates differ within a model family, and Bedrock and Google-managed Claude set their own.
- Do not plan a rollback to a model that retires during the rollout.

## 2. Baseline the old model now

Save outputs, scores, latency, token counts and cost while it still answers. If the old model is already gone, use logged outputs where available and record that no paired comparison was possible; the step 3 verdict is then at best **inconclusive**. Agree a cost cap with the user and stub write tools for these runs and the section 4 sweeps.

If the old model is also an eval judge, hold the judge fixed while comparing products. Migrate the judge as a separate change, recalibrated through `build-evals`, and rescore the saved baseline outputs with the new judge.

## 3. Read the official guide for your source model

Changes differ by source and target, so use the guide for this exact pair, not memory. Check each:

| Check | Typical failure |
|---|---|
| Request shape | rejected sampling parameters, prefill, forced tool choice, thinking settings, schema keywords |
| Default effort | drops silently; set it explicitly |
| Tokenizer | same text costs more tokens; revisit `max_tokens`, compaction triggers, budgets |
| Stop reasons | new values fall through to "success" |
| Tool calls | different escaping or missing text blocks break parsers |
| History | edited or cross-model history rejected, or reasoning dropped |
| Platform | feature, region, retention or rate-limit differences |

Fix request errors first. Otherwise the evals measure broken calls.

## 4. Tune in order

1. Run the old prompt on the new model with effort set to the old level. This isolates the model's own effect.
2. Sweep effort on your evals.
3. Then edit the prompt. Try deleting workarounds written for the old model, one at a time (judgement). Gate wording that helps only one model to that model.

Compare quality, latency and **run cost per successful task** (all calls, retries and tools, as `/operate-ai-system` defines it). A cheaper token price can still cost more per task. If review or escalation changes too, call `choose-approach` for the full cost per verified success.

## 5. Canary with history in both directions

Test an old conversation continuing on the new model, and a new one continuing on the old model after rollback. Some reasoning blocks are not readable by other models, so an automatic fallback can lose context without an error. Check the fallback path the same way.

A cold prompt cache raises cost and latency at first. Compare after both groups are warm (judgement).

## Finish

**Done when** the provider usage export shows no unexplained caller on the old ID, the comparison is saved, and cutover finished before the retirement date. If the old ID must stay for rollback, record its owner and removal date. If the export was unavailable or no comparison was possible, say so. If the release is held, blocked or rolled back, record instead the remaining callers, the retirement date and the next decision.

Afterwards:

- Keep an inventory of ID, platform, owner and retirement date, checked on a schedule.
- Pin dated snapshots where offered, and rerun a small fixed suite even without deploys.
- Give any preview model a tested fallback; its notice can be as short as weeks.

Check [current-facts.md](current-facts.md) for dates, then open its source.

## Sources

- https://platform.claude.com/docs/en/models/opus-5-6/migration-guide
- https://platform.claude.com/docs/en/about-claude/model-deprecations
- https://developers.openai.com/api/docs/deprecations
- https://arxiv.org/abs/2307.09009 (hosted behaviour differed between versions; old, narrow tasks)

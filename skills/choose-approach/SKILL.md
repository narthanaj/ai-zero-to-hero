---
name: choose-approach
description: Picks the simplest AI approach that meets a measured target and records the decision. Use when someone proposes RAG, an agent, multiple agents or fine-tuning and no simpler option has been tested, asks which AI design fits a task, or asks whether a feature needs AI at all.
---

# Choose approach

Produce a short written decision: the simplest approach that meets a measured target, what failed below it, and what would change the decision. This prevents building the design named in the request ("add RAG", "make it an agent") before anything simpler has been shown to fail.

If the user has already decided and wants it built, state the simplest untested alternative in one sentence, then follow their choice.

For a quick question or a cheap, reversible feature, answer in the reply: the simplest option, why, and the test that would change it. Run the full steps when the build is costly or hard to undo, or the user asks for evidence.

## 1. Frame the decision

Look in the repo first: existing rules, prompts, logs, labelled data, evals, traffic. Ask the user only for what you cannot find. Write down:

- The task as input, output and who acts on it, plus today's method and its cost.
- The target: metric, number, latency limit and cost per task. Mark a number you proposed as an assumption.
- The costliest error, who would notice it, and whether it can be undone.

If the value is in doubt, errors are costly, or the output replaces a person's judgement, open [use-case economics](references/use-case-economics.md) and do sections 1, 2 and 5 now. Return for sections 3 and 4 once step 3 has a scored candidate.

Post this frame to the user, or save it in the decision file, before the first run.

**Done when** the posted or saved frame has a metric, number, latency limit and cost limit, marks its assumptions, and predates the first result.

## 2. Build a small comparison set

Collect about 20 (judgement) representative tasks with checkable outcomes, including hard and unanswerable ones. Keep some unseen while you iterate. This is a screen: it exposes a design that plainly fails, but cannot separate two close ones or prove a target is met. Even 18/20 is compatible with a true rate of roughly 70% to 97%. Report passes/n, and call `build-evals` when candidates are close, a score is near the target, errors are costly, or the result will gate a release.

With no data or no way to run anything, write the decision as **provisional** and name the cheapest test that would settle it. Skip the scoring in steps 3 and 4: apply the step 4 table to the failures you expect, labelled as expected, choose the simplest plausible option, then go to step 5. Never present an expected score as a measured one.

**Done when** one repeatable procedure scores any candidate on the same tasks, or the decision is marked provisional.

## 3. Run the simplest baselines

1. No model: rules, a query, search, or the current manual process.
2. One model call with clear instructions, a few examples and structured output. If the needed knowledge is small and stable, put all of it in the prompt.

If the output is a number, rank or label predicted from structured columns or history, the baseline is a constant or existing heuristic, then a linear model or boosted trees, not a language model. Call `run-ml-experiment`.

Stop at the first baseline that meets the target on unseen tasks and go to step 5. If the model call misses it, read the failures and revise the prompt at least once before moving on. A weak prompt makes every complex design look justified.

**Done when** each baseline has a score, cost and latency on the same tasks, or is skipped with a reason.

## 4. Let the failures pick the next step

Read the failures and label each. Call `error-analysis` if there are too many to read in one sitting or the causes are unclear. Address the dominant label first:

| Dominant failure | Try next |
|---|---|
| Fact missing from the input, private or changing | Retrieval: a query, live search or an index |
| Right fact was in the input, answer still wrong | Rerun with only the relevant passage. If that fixes it, select context (retrieval). If not: prompt, examples, decomposition or a stronger model |
| Needs counts, joins or exact filters | Query the database, do not embed the rows |
| Several steps you can write down | Workflow: code owns the path, the model fills steps |
| Next step depends on what the last one found | One agent, with a step cap and a real check |
| Format, style or skill gap that survives prompting | Fine-tuning |
| Quality is met, cost or latency is not | Caching, a smaller model, retrieval if a long context is the cause, then distillation |
| Input is wrong or the target is ambiguous | Fix the data or the spec |

Rules that override habit:

- **Fine-tuning is not a way to add facts.** Training on facts the model does not know can increase hallucination. Use retrieval.
- **Multiple agents are the exception.** Consider them only for independent subtasks, reading beyond one context window, or a reviewer with clean context. Compare with one agent at an equal token budget: much of the reported gain is extra compute.
- **Tool calls do not make something an agent.** If code can fix the order, keep it a workflow.
- Change one thing per comparison, and keep a step up only if its gain is worth its added cost, latency and upkeep.

Open [decision branches](references/decision-branches.md) before moving to retrieval, an agent, multiple agents or fine-tuning: it gives the evidence each needs and the cheaper options inside it. Open [current facts](references/current-facts.md) before recommending a hosted fine-tuning service or pretrained tabular weights, because several have closed or carry licence limits.

**Done when** the chosen approach meets the target on unseen tasks and every simpler one tried has a recorded failure, or you report that nothing met it and offer to narrow the task, add human review, or stop.

## 5. Write the decision

Put it where the project keeps decisions, otherwise in the reply. Keep it under a page:

```
Decision: <approach> (measured | provisional)
Target: <metric, limit, cost, latency>
Results: <each candidate: score, cost, latency, same n tasks>
Failed below it: <simpler option, and its dominant failure>
Skipped: <option, and why it was not worth testing>
Would change this: <observable trigger, threshold, who watches it>
Next: <first build step>
```

If you used use-case economics, add `Verdict: <go | go with human review | use rules | stop>` and `Kill if: <number> by <date>`, and link its tables as an attachment.

A trigger must be observable: "corpus outgrows the context budget", not "if requirements change".

Then hand on:

- Rules or stop: end here, with no AI build step.
- Agent: call `build-agent`. Predictive model: call `run-ml-experiment`.
- Suggest to the user, who must start these: `/ship-llm-feature` for a prompt or workflow, `/build-retrieval` for retrieval, `/prepare-dataset` then `/post-train-model` for fine-tuning.

**Done when** every line is filled, with "not measured" where that is the truth.

## Teach

Just before revealing the baseline results, ask once: "What will be the single call's most common failure: missing facts, wrong behaviour, or a path it cannot plan?" Then reveal the labelled counts and how the largest one chose the next step. Skipping is free; if the user says "just ship", ask nothing.

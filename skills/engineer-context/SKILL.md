---
name: engineer-context
description: Decides what an LLM sees at each step and proves nothing important was lost. Use when an LLM app or agent forgets rules or earlier facts, gets worse in long sessions, fills its context window or pays repeatedly for the same text, or when designing compaction, memory or context loading.
---

# Engineer context

Outcome: a **context plan** that gives every item in the window a reason to be there, with a test showing that rules and facts survive when it shrinks. This prevents two failures: filling the window because it fits, and summaries that silently drop a rule.

**Short path.** For one bloated source, such as a tool that returns whole records, bound it at the source, rerun a few real tasks before and after, report tokens and results, and stop. Skip the rest. If anything is summarised, or a standing rule was lost, do every step.

**Different job?** Finding the right documents: suggest `/build-retrieval`. A repo's `AGENTS.md` or `CLAUDE.md`: suggest `/agent-ready-repo`. Crash recovery and duplicate actions: call `build-agent`.

Look first for a failure table, traces or an eval suite, and read those instead of the whole earlier conversation. If there are none, continue and say so.

## 1. Measure what is in the window

Take real requests: a typical one, a long one and a failing one. Capture the exact input sent, then count tokens by source with the provider's counter:

```
Source | Tokens: typical / long / failing | Changes every: request, session, release | Used by the answer?
instructions, tool definitions, examples, retrieved text, history, tool results, memory
```

For a wrong answer, check whether the needed fact or rule was in that input:

- **Absent**: it was never loaded, or was cut. Go to step 2.
- **Present, still wrong**: rerun with only the relevant part. If that fixes it, the rest is distracting: go to step 2. If not, the fault is the prompt or model: call `error-analysis` if the cause is unclear, and stop.

Captured input can hold personal data. Redact it and keep it out of git.

**Done when** the table is filled from captured requests, or marked estimated with the reason.

## 2. Give each item one place

| Place | For |
|---|---|
| Always present | Task, standing rules, and what nearly every step needs |
| Loaded when needed | Long procedures, reference material, tools used by a few tasks |
| Saved outside, with a pointer | Large results, logs, files: keep the path, URL or ID |
| Kept by a subagent | Separable reading that can return a short typed result |
| Removed | Duplicates, stale results, text the model can find by itself |

- Fitting in the window is not a reason to include something. Remove near-duplicates and plausible but wrong passages first.
- State which rule wins for each pair that can apply to the same input.
- Keep failed actions in an agent's history, so it does not repeat them.
- A loaded-on-demand item needs a cue that is always present: its name and when to open it.

**Done when** every row of the table has one place and a reason.

## 3. Order it so it can be reused

Order from most to least stable: tools, instructions, shared documents, history, new input. Keep timestamps and IDs out of the stable part, and the tool list fixed for a session. With long documents, put the question after them.

Cache rules differ by provider and misses are silent. Read the provider's live page and [current-facts.md](references/current-facts.md), then send the same prefix twice and check the cached-token count.

**Done when** the second call reports cached tokens covering the intended prefix, or the record says why caching does not apply or could not be tested.

## 4. Shrink in the safest order

Skip this step if the longest real session stays well inside the window without losing quality.

1. Bound tool output at the source: fields, rows, length.
2. Clear old tool results, leaving a marker and the ID to fetch each again.
3. Summarise only when clearing is not enough.

Store standing rules, approvals and decisions outside the text being summarised, and add them back word for word afterwards. In one test, compactors kept 17% of side constraints on average.

Text cannot enforce a rule. If breaking it would cause real harm, call `secure-agent` to put it in code.

Open [compaction-and-memory.md](references/compaction-and-memory.md) before writing a summary prompt, adding memory across sessions, or using a provider's compaction.

**Done when** each shrinking step has a trigger, a list of what must survive and a way to recover what was removed, or the step is skipped with its reason.

## 5. Prove nothing important was lost

Agree a spend cap and stub external writes. Run old and new context on the same tasks, several times each:

- **Quality**: task results. Call `build-evals` if no suite exists and the change matters.
- **Survival**: plant rules and facts early, shrink the context several times, then probe each one.
- **Cost**: total input, cached and output tokens per successful task.

Change one item at a time. Restore any removed block whose absence lowers the score by more than repeat runs vary. A rule that guards a rare, costly error keeps its own test, because a small suite will not notice its loss (judgement).

**Done when** every planted rule survives, every missed fact can be looked up, and quality and cost are reported for both versions; or each test that could not run is listed with the reason.

## 6. Hand over the context plan

Save it beside the prompts or agent code:

```
Measured: tokens by source, before / after
Placement: item -> place, reason
Order and cache: stable prefix; cached tokens seen
Shrinking: trigger -> action -> what must survive -> how to recover it
Survival test: rules kept k/n, facts recovered k/n, number of compactions
Quality and cost: before / after, n tasks
Not checked: ...
```

If the system is live, suggest `/release-ai-change`, because a context change is a behaviour change. For ongoing token and cache tracking, suggest `/operate-ai-system`.

**Done when** every line is filled or marked not applicable, and the user knows the next step.

## Teach

Just before showing the step 5 survival result, ask once: "Which of your standing rules will disappear first when this conversation is summarised?" Then show which ones did. Skipping is free; on "just ship", ask nothing.

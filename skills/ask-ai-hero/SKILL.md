---
name: ask-ai-hero
description: Not sure which skill to use? Say what you are working on and get the one skill to use next, and why.
disable-model-invocation: true
argument-hint: "[what you are trying to do]"
---

# Ask AI Hero

Outcome: the user knows the **one** skill to use next and why. This prevents starting in the middle, such as building retrieval nobody showed was needed, or tuning a prompt before reading its failures.

**Short path.** If the request already matches one row below, skip step 1's question and answer. If no row fits, say so and help directly; do not force a skill onto the task.

## 1. Place the user

Read the request and the conversation. If a repo is open, glance at it for what already exists: a decision, failure table, eval suite, security report, data or run record, live deployment. Do not start the work itself.

If two rows still fit and the choice changes the answer, ask **one** question about the user's situation, such as "Is this live with users yet?" Otherwise ask nothing. If the answer leaves it open, pick the earlier skill in the flow and state your assumption.

**Done when** one row matches, or you have concluded that none does.

## 2. Pick from the map

Names with a slash are started by the user. The others you can call yourself. In Codex, tell the user to type `$` instead of the slash.

### Main flow: building an AI feature or agent

```
choose-approach
  -> /ship-llm-feature | /build-retrieval | build-agent
  -> error-analysis <-> build-evals
  -> secure-agent
  -> /release-ai-change
  -> /operate-ai-system
  -> back to error-analysis
```

People can join at any point. `engineer-context` fits wherever the input grows too large. `secure-agent` comes earlier when an agent is about to get real credentials, untrusted content or write access.

| Situation | Skill |
|---|---|
| Has an idea, or a design nobody has tested against something simpler | `choose-approach` |
| One model call or a coded workflow is enough; build and deploy it | `/ship-llm-feature` |
| Answers must come from a document collection, or search is failing | `/build-retrieval` |
| The model must choose its own steps, or an agent loops, loses work after a restart or repeats actions | `build-agent` |
| Forgets rules or facts in long sessions, fills its window, or resends the same text | `engineer-context` |
| Outputs are bad and nobody knows why | `error-analysis` |
| Failures are known; needs tests, a judge or a trustworthy comparison | `build-evals` |
| Untrusted input, new tools or secrets; sandboxing a coding agent; vetting a package or MCP server | `secure-agent` |
| A prompt, model, retrieval or tool change is ready for users | `/release-ai-change` |
| Live system needs tracing, or its quality, cost or speed has a problem | `/operate-ai-system` |

### Model work

Usual order for tuning a language model: `/prepare-dataset`, `/post-train-model`, `/serve-model`, `/release-ai-change`. For a predictive model: `/prepare-dataset`, then `run-ml-experiment`.

| Situation | Skill |
|---|---|
| Raw data must become a training or evaluation set | `/prepare-dataset` |
| Train, compare or debug a predictive or neural model, or reproduce a paper | `run-ml-experiment` |
| Prompting and retrieval have been shown to fall short | `/post-train-model` |
| Hosted API or own GPUs, load tests, fallbacks | `/serve-model` |

### Building software with AI

| Situation | Skill |
|---|---|
| Coding agents ignore rules, or cannot check their work in this repo | `/agent-ready-repo` |
| Hand a coding task to an agent, or check its "done" claim | `delegate-with-proof` |
| Migration, upgrade, infrastructure change, an outage in ordinary software, or measuring whether coding agents pay off | `/maintain-with-agents` |

### Learning

To learn AI development rather than finish a task, use `/learn-ai-dev`.

Optional outside skills, if installed: `/teach` for learning another topic, `/to-spec` to write up a plan, `/implement` to build from a spec.

### Close calls

- **Users are being harmed or costs are running away now**: `/operate-ai-system`, without a question. If ordinary software is down, `/maintain-with-agents`.
- **"Add RAG", "make it an agent" or "fine-tune it"**: `choose-approach`, unless a simpler option has already been shown to fail or the user has firmly decided.
- **"Write evals" with no known failures**: `error-analysis` first. Before launch, expected failures are enough for `build-evals`.
- **Slow or expensive**: `/operate-ai-system` to find the cause; `/serve-model` if the question is where the model runs.

**Done when** exactly one skill is chosen, or none fits.

## 3. Answer

Before describing a skill beyond its row here, read its `SKILL.md` (a sibling of this skill's folder). The file wins over this map. If it is missing, say it is not installed and offer to help directly.

Reply in a few lines:

```
Next: <one skill>
Why: <the fact about their situation that decided it>
Start with: </name plus a filled-in argument, or "I can start this now">
After that: <the likely following skill, only if useful>
```

- **No slash**: you may start it now if the user asked for the work to be done. If they only asked which skill to use, offer.
- **Slash**: only suggest it. The user must type it. Do not run it or imitate its steps.

**Done when** the user has one next skill with a reason, and either it has started or they know what to type; or they know that no skill here fits.

This skill asks no teaching question. The skill it leads to has its own.

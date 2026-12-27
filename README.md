# AI Zero to Hero Skills

[![Check](https://github.com/narthanaj/ai-zero-to-hero-skills/actions/workflows/check.yml/badge.svg)](https://github.com/narthanaj/ai-zero-to-hero-skills/actions/workflows/check.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A pack of 19 agent skills for AI development. It covers two jobs: building AI systems (LLM features, agents, retrieval, models) and building ordinary software with coding agents.

It works in Claude Code, Cursor, Codex and GitHub Copilot. It is for everyone from beginners who want a guided path to experienced engineers who want a checklist with proof at each step. No language or framework is required. The skills tell the agent to follow what your project already uses.

## The failures it targets

- Building RAG, an agent or a fine-tune before anything simpler has been shown to fail.
- Writing metrics and judges for failures nobody has seen, or trusting a grader nobody has tested.
- Writing LLM code from memory of an old SDK, and treating a refusal or cut-off reply as a JSON bug.
- Long sessions that forget their rules, and context windows filled because the text fits.
- Agents that lose state, repeat payments or messages, or rely on a prompt as their security boundary.
- Releases that cannot be traced to a version or rolled back.
- Leaked test data, unfair baselines, and noise reported as a gain.
- Accepting an agent's "done" without evidence.
- Mistaking AI-assisted work for skill.

Each skill is a short set of steps. Every step ends with a "Done when" condition that someone else could check, and small tasks get a shorter path.

## Install

You need [Node.js](https://nodejs.org) 22 or later. Run this in your project, on Windows, macOS or Linux:

```sh
npx ai-zero-to-hero@latest
```

It finds your AI tools, asks which skills and tools you want, and shows what it will do before it starts. It supports Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, Windsurf and [many more](installer/agents.mjs).

| To | Run |
|---|---|
| Install for all your projects | `npx ai-zero-to-hero@latest --global` |
| Skip the questions | `npx ai-zero-to-hero@latest --agent claude-code,cursor` |
| Preview without changing anything | `npx ai-zero-to-hero@latest --yes --dry-run` |
| Update | `npx ai-zero-to-hero@latest update` |
| See tools and what is installed | `npx ai-zero-to-hero@latest list` |
| Uninstall | `npx ai-zero-to-hero@latest remove` |

Skills you edited, or that came from somewhere else, are left alone. Add `--force` to replace them; it saves a backup first. The installer has no dependencies and collects no data.

### Other ways to install

Choose one method per tool. Using two makes every skill appear twice.

- **Claude Code plugin** (2.1.292 or later): `claude plugin install ai-zero-to-hero --marketplace narthanaj/ai-zero-to-hero-skills`. Update it with `claude plugin update ai-zero-to-hero@ai-zero-to-hero`, then restart Claude Code.
- **[skills](https://github.com/vercel-labs/skills) installer:** `npx skills@latest add narthanaj/ai-zero-to-hero-skills`. It sends anonymous usage data unless you set `DISABLE_TELEMETRY=1`.
- **A clone**, if you want to change the skills: see [below](#or-link-a-clone).

### Start a skill

| Tool | Type | Tested |
|---|---|---|
| Claude Code | `/ask-ai-hero` | Yes, see [Status](#status) |
| Codex | `$ask-ai-hero` | Files checked only, not run in Codex |
| Cursor | `/ask-ai-hero` | Files checked only, not run in Cursor |
| GitHub Copilot in VS Code | `/ask-ai-hero` | Files checked only, not run in Copilot |

Then say what you are working on. To learn rather than finish a task, use `learn-ai-dev` instead. In the rest of this page a slash means you type the name; in Codex, type `$` in its place. If another Claude Code skill has the same name, use the full form, such as `/ai-zero-to-hero:ask-ai-hero`.

### Or link a clone

Use this in Claude Code if you want to change the skills. You need Git and Python 3.

```sh
git clone https://github.com/narthanaj/ai-zero-to-hero-skills.git
cd ai-zero-to-hero-skills
scripts/link
```

`scripts/link` symlinks each skill into `~/.claude/skills`, so keep the clone where it is. If a skill with the same name already exists there, the script reports a conflict and leaves it alone. Run the script again after pulling an update that adds or removes skills.

- Link somewhere else: `scripts/link --target DIR`
- Uninstall: `scripts/link --remove` (add the same `--target DIR` if you used one)

## Main flow

For an AI feature or agent:

```
choose-approach
  -> /ship-llm-feature | /build-retrieval | build-agent
  -> error-analysis <-> build-evals
  -> secure-agent
  -> /release-ai-change
  -> /operate-ai-system
  -> back to error-analysis
```

A slash means you type it. Join at any point. Use `engineer-context` wherever the input grows too large, and `secure-agent` earlier if an agent is about to get real credentials, untrusted content or write access.

For model work:

- Tuning a language model: `/prepare-dataset`, `/post-train-model`, `/serve-model`, `/release-ai-change`.
- Predictive model: `/prepare-dataset`, then `run-ml-experiment`.

## How skills hand over

Each skill looks for the result an earlier one left, and leaves its own under a fixed name. If a result is missing, the skill carries on and says so.

- Main flow: decision, failure table, eval suite, context plan, retrieval report, security report, release record, operations report.
- Model work: data record, run record, serving decision.
- Coding: proof report.

## Skills

"You type it" means only you can start the skill. "Claude can start it" means Claude may start it when it fits the task, and you can also type its name with a slash.

| Skill | What it does | How it starts |
|---|---|---|
| **Getting started** | | |
| [ask-ai-hero](skills/ask-ai-hero/SKILL.md) | Names the one skill to use next, and why | You type it |
| [learn-ai-dev](skills/learn-ai-dev/SKILL.md) | Finds your level, then teaches through your own work with unaided checks | You type it |
| **Main flow** | | |
| [choose-approach](skills/choose-approach/SKILL.md) | Picks the simplest approach that meets a measured target | Claude can start it |
| [ship-llm-feature](skills/ship-llm-feature/SKILL.md) | Takes an LLM feature to a deployed first version with handled failures | You type it |
| [error-analysis](skills/error-analysis/SKILL.md) | Turns real outputs into a counted, ranked table of failures | Claude can start it |
| [build-evals](skills/build-evals/SKILL.md) | Builds an eval suite whose graders have been tested | Claude can start it |
| [secure-agent](skills/secure-agent/SKILL.md) | Puts agent security in code; also covers sandboxing and vetting packages | Claude can start it |
| [release-ai-change](skills/release-ai-change/SKILL.md) | Rolls out a change with a canary and a rehearsed rollback | You type it |
| [operate-ai-system](skills/operate-ai-system/SKILL.md) | Traces a live system and fixes quality, cost and latency problems | You type it |
| **Building AI** | | |
| [build-retrieval](skills/build-retrieval/SKILL.md) | Builds or fixes document search, starting from the simplest option | You type it |
| [build-agent](skills/build-agent/SKILL.md) | Builds an agent with limits, durable state and safe retries | Claude can start it |
| [engineer-context](skills/engineer-context/SKILL.md) | Decides what a model sees at each step, and proves rules survive long sessions | Claude can start it |
| [prepare-dataset](skills/prepare-dataset/SKILL.md) | Turns raw data into a versioned dataset with leak-checked splits | You type it |
| [run-ml-experiment](skills/run-ml-experiment/SKILL.md) | Trains and compares models with fair baselines and reruns | Claude can start it |
| [post-train-model](skills/post-train-model/SKILL.md) | Fine-tunes, reinforces or distils a language model | You type it |
| [serve-model](skills/serve-model/SKILL.md) | Compares hosted and self-hosted serving, then tests load and fallbacks | You type it |
| **Building with AI** | | |
| [agent-ready-repo](skills/agent-ready-repo/SKILL.md) | Sets up one runnable check, a short instruction file and enforced rules | You type it |
| [delegate-with-proof](skills/delegate-with-proof/SKILL.md) | Hands coding work to an agent and checks the evidence that comes back | Claude can start it |
| [maintain-with-agents](skills/maintain-with-agents/SKILL.md) | Handles migrations, upgrades, infrastructure changes and incidents, and measures whether agents pay off | You type it |

## Evidence and its limits

The rules draw on 578 findings across 28 topics in [docs/research](docs/research), collected in December 2026 from papers, official docs, course material, vendor posts and practitioner writing. Each finding lists its source. A sample was fact-checked, and each finding carries the result:

| Status | Findings |
|---|---|
| Confirmed | 217 |
| Corrected | 39 |
| Unverifiable | 4 |
| Not checked | 318 |

Know the limits:

- More than half of the findings were not in the checked sample.
- Many pages were read through a summarising tool, and some papers only as abstracts. Open the source before quoting a number.
- Some sources are vendors reporting on their own products.
- Sources disagree in places. See [the list of contradictions](docs/research/_contradictions.md).
- Thresholds marked "(judgement)" have no source.
- Model names, prices, limits and legal dates go stale. Skills keep them in `references/current-facts.md` and tell Claude to check the source live.

A sourced rule is not proof that a skill built from it helps.

## Status

Version 0.4.1. The tests below ran on 0.1.0 and 0.2.0; later versions change installation, not the steps in the skills. The installer is tested on Windows, macOS and Linux, which shows that files land in the right folders, not that every tool runs the skills well. Every skill was compared with Claude Code working without the pack, on one to three questions each, 3 runs per side. The full numbers, misses and limits are in [evals/RESULTS.md](evals/RESULTS.md).

- **Improved the answers in at least one test (11):** `learn-ai-dev`, `ship-llm-feature`, `prepare-dataset`, `build-agent`, `build-evals`, `delegate-with-proof`, and by small margins that could be chance, `engineer-context`, `error-analysis`, `maintain-with-agents`, `choose-approach` and `agent-ready-repo`.
- **No measured gain (8):** `build-retrieval`, `operate-ai-system`, `post-train-model`, `release-ai-change`, `run-ml-experiment`, `secure-agent`, `serve-model` and `ask-ai-hero`. In most of these tests Claude already met every criterion without the pack.
- **Starting on their own:** the skills started in 27 of 31 cases where they should, and stayed quiet in all 24 near-misses. If one does not start, type its name.

The new hand-offs between skills showed no measured gain in two tests.

These are small tests of single answers, scored against criteria the author wrote. They say nothing yet about long sessions or real projects.

## Contributing

Issues and pull requests are welcome. The most useful report is a real case where a skill gave bad advice or did not start. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, and report security problems privately through [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)

<div align="center">

<img src="https://raw.githubusercontent.com/narthanaj/ai-zero-to-hero-skills/main/docs/assets/banner.svg" alt="AI Zero to Hero Skills: 19 agent skills for building AI, and building with AI" width="100%">

[![npm](https://raw.githubusercontent.com/narthanaj/ai-zero-to-hero-skills/main/docs/assets/npm.svg)](https://www.npmjs.com/package/ai-zero-to-hero)
[![Check](https://github.com/narthanaj/ai-zero-to-hero-skills/actions/workflows/check.yml/badge.svg)](https://github.com/narthanaj/ai-zero-to-hero-skills/actions/workflows/check.yml)
[![License: MIT](https://raw.githubusercontent.com/narthanaj/ai-zero-to-hero-skills/main/docs/assets/license.svg)](LICENSE)

**For Claude Code, Codex, Cursor, GitHub Copilot and [many more](installer/agents.mjs)**

[Quick start](#quick-start) · [Skills](#skills) · [How it works](#how-it-works) · [Test results](#test-results) · [Contributing](#contributing)

</div>

---

Skills are short instructions your AI coding tool follows. This pack covers two jobs: **building AI systems** (LLM features, agents, retrieval, models) and **building ordinary software with coding agents**.

- **Start simple.** Try the simplest approach that could meet your target before RAG, agents or fine-tuning.
- **Prove each step.** Every step ends with a "Done when" condition that someone else could check.
- **Keep your stack.** No language or framework is required. The skills follow what your project already uses.
- **Learn as you go.** Beginners get a guided path. Experienced engineers get a checklist.

## Quick start

You need [Node.js](https://nodejs.org) 22 or later. Run this in your project, on Windows, macOS or Linux:

```sh
npx ai-zero-to-hero@latest
```

It finds your AI tools, asks what to install, and shows the plan before it starts. Then restart your tool and type:

| Your tool | Find the right skill | Learn AI development |
|---|---|---|
| Claude Code, Cursor, GitHub Copilot | `/ask-ai-hero` | `/learn-ai-dev` |
| Codex | `$ask-ai-hero` | `$learn-ai-dev` |

### Commands

| To | Run |
|---|---|
| Install for all your projects | `npx ai-zero-to-hero@latest --global` |
| Skip the questions | `npx ai-zero-to-hero@latest --agent claude-code,codex` |
| Preview without changing anything | `npx ai-zero-to-hero@latest --yes --dry-run` |
| Update | `npx ai-zero-to-hero@latest update` |
| See tools and what is installed | `npx ai-zero-to-hero@latest list` |
| Uninstall | `npx ai-zero-to-hero@latest remove` |

The installer has no dependencies and collects no data. It leaves alone skills you edited or that came from somewhere else. `--force` replaces them after saving a backup.

<details>
<summary><b>Other ways to install</b></summary>

<br>

Choose one method per tool. Using two makes every skill appear twice.

**Claude Code plugin** (2.1.292 or later)

```sh
claude plugin install ai-zero-to-hero --marketplace narthanaj/ai-zero-to-hero-skills
```

To update, run `claude plugin update ai-zero-to-hero@ai-zero-to-hero`, then restart Claude Code. If another skill has the same name, use the full form, such as `/ai-zero-to-hero:ask-ai-hero`.

**The [skills](https://github.com/vercel-labs/skills) installer**

```sh
npx skills@latest add narthanaj/ai-zero-to-hero-skills
```

It sends anonymous usage data unless you set `DISABLE_TELEMETRY=1`.

**A clone, to change the skills in Claude Code** (needs Git and Python 3)

```sh
git clone https://github.com/narthanaj/ai-zero-to-hero-skills.git
cd ai-zero-to-hero-skills
scripts/link
```

This links each skill into `~/.claude/skills`, so keep the clone where it is. Run it again after an update that adds or removes skills. Use `--target DIR` for another folder, and `--remove` to uninstall.

</details>

## Skills

**Auto** means your AI tool may start the skill when it fits the task. **Typed** means only you start it. You can type any skill's name: `/name`, or `$name` in Codex.

### Getting started

| Skill | What it does | Starts |
|---|---|---|
| [ask-ai-hero](skills/ask-ai-hero/SKILL.md) | Names the one skill to use next, and why | Typed |
| [learn-ai-dev](skills/learn-ai-dev/SKILL.md) | Finds your level, then teaches through your own work with unaided checks | Typed |

### Main flow

| Skill | What it does | Starts |
|---|---|---|
| [choose-approach](skills/choose-approach/SKILL.md) | Picks the simplest approach that meets a measured target | Auto |
| [ship-llm-feature](skills/ship-llm-feature/SKILL.md) | Takes an LLM feature to a deployed first version with handled failures | Typed |
| [error-analysis](skills/error-analysis/SKILL.md) | Turns real outputs into a counted, ranked table of failures | Auto |
| [build-evals](skills/build-evals/SKILL.md) | Builds an eval suite whose graders have been tested | Auto |
| [secure-agent](skills/secure-agent/SKILL.md) | Puts agent security in code; also covers sandboxing and vetting packages | Auto |
| [release-ai-change](skills/release-ai-change/SKILL.md) | Rolls out a change with a canary and a rehearsed rollback | Typed |
| [operate-ai-system](skills/operate-ai-system/SKILL.md) | Traces a live system and fixes quality, cost and latency problems | Typed |

### Building AI

| Skill | What it does | Starts |
|---|---|---|
| [build-retrieval](skills/build-retrieval/SKILL.md) | Builds or fixes document search, starting from the simplest option | Typed |
| [build-agent](skills/build-agent/SKILL.md) | Builds an agent with limits, durable state and safe retries | Auto |
| [engineer-context](skills/engineer-context/SKILL.md) | Decides what a model sees at each step, and proves rules survive long sessions | Auto |
| [prepare-dataset](skills/prepare-dataset/SKILL.md) | Turns raw data into a versioned dataset with leak-checked splits | Typed |
| [run-ml-experiment](skills/run-ml-experiment/SKILL.md) | Trains and compares models with fair baselines and reruns | Auto |
| [post-train-model](skills/post-train-model/SKILL.md) | Fine-tunes, reinforces or distils a language model | Typed |
| [serve-model](skills/serve-model/SKILL.md) | Compares hosted and self-hosted serving, then tests load and fallbacks | Typed |

### Building with AI

| Skill | What it does | Starts |
|---|---|---|
| [agent-ready-repo](skills/agent-ready-repo/SKILL.md) | Sets up one runnable check, a short instruction file and enforced rules | Typed |
| [delegate-with-proof](skills/delegate-with-proof/SKILL.md) | Hands coding work to an agent and checks the evidence that comes back | Auto |
| [maintain-with-agents](skills/maintain-with-agents/SKILL.md) | Handles migrations, upgrades, infrastructure changes and incidents, and measures whether agents pay off | Typed |

## How it works

For an AI feature or agent, the skills form a loop. Join at any point.

```mermaid
flowchart LR
    A[choose-approach] --> B[ship-llm-feature]
    A --> C[build-retrieval]
    A --> D[build-agent]
    B & C & D --> E[error-analysis]
    E <--> F[build-evals]
    E --> G[secure-agent]
    G --> H[release-ai-change]
    H --> I[operate-ai-system]
    I --> E
```

- **Long inputs or sessions:** use `engineer-context` whenever the input grows too large.
- **Real credentials, untrusted content or write access:** use `secure-agent` before the agent gets them.
- **Tuning a language model:** `prepare-dataset`, `post-train-model`, `serve-model`, then `release-ai-change`.
- **Predictive model:** `prepare-dataset`, then `run-ml-experiment`.

<details>
<summary><b>The failures it targets</b></summary>

<br>

- Building RAG, an agent or a fine-tune before anything simpler has been shown to fail.
- Writing metrics and judges for failures nobody has seen, or trusting a grader nobody has tested.
- Writing LLM code from memory of an old SDK, and treating a refusal or cut-off reply as a JSON bug.
- Long sessions that forget their rules, and context windows filled because the text fits.
- Agents that lose state, repeat payments or messages, or rely on a prompt as their security boundary.
- Releases that cannot be traced to a version or rolled back.
- Leaked test data, unfair baselines, and noise reported as a gain.
- Accepting an agent's "done" without evidence.
- Mistaking AI-assisted work for skill.

</details>

<details>
<summary><b>How skills hand over</b></summary>

<br>

Each skill looks for the result an earlier one left, and leaves its own under a fixed name. If a result is missing, the skill carries on and says so.

- **Main flow:** decision, failure table, eval suite, context plan, retrieval report, security report, release record, operations report.
- **Model work:** data record, run record, serving decision.
- **Coding:** proof report.

</details>

## Test results

Every skill was compared with Claude Code working without the pack, on one to three questions each, 3 runs per side.

| Result | Skills |
|---|---|
| **Better answers in at least one test** (6) | `learn-ai-dev`, `ship-llm-feature`, `prepare-dataset`, `build-agent`, `build-evals`, `delegate-with-proof` |
| **Small gains that could be chance** (5) | `engineer-context`, `error-analysis`, `maintain-with-agents`, `choose-approach`, `agent-ready-repo` |
| **No measured gain** (8) | `build-retrieval`, `operate-ai-system`, `post-train-model`, `release-ai-change`, `run-ml-experiment`, `secure-agent`, `serve-model`, `ask-ai-hero` |

Where there was no gain, Claude usually met every criterion without the pack. Auto skills started in 27 of 31 cases where they should, and stayed quiet in all 24 near-misses.

These are small tests of single answers, scored against criteria the author wrote. They say nothing yet about long sessions or real projects. Every score and miss is in [evals/RESULTS.md](evals/RESULTS.md).

<details>
<summary><b>What was tested where</b></summary>

<br>

- **Claude Code:** the full comparison above, on versions 0.1.0 and 0.2.0. Later versions change installation, not the steps in the skills.
- **Codex:** a short check of five requests. All 8 auto skills were listed, `$ask-ai-hero` and `build-evals` started correctly, and the typed skills did not start by themselves.
- **Cursor and GitHub Copilot:** installation only.
- **Installer:** automated tests on Windows, macOS and Linux.
- **Hand-offs between skills:** no measured gain in two tests.

</details>

## Research

The rules draw on **578 findings across 28 topics** in [docs/research](docs/research), collected in December 2026 from papers, official docs, course material, vendor posts and practitioner writing. Each finding lists its source. A sourced rule is not proof that a skill built from it helps.

<details>
<summary><b>Fact-checking and limits</b></summary>

<br>

| Status | Findings |
|---|---|
| Confirmed | 217 |
| Corrected | 39 |
| Unverifiable | 4 |
| Not checked | 318 |

- More than half of the findings were not in the checked sample.
- Many pages were read through a summarising tool, and some papers only as abstracts. Open the source before quoting a number.
- Some sources are vendors reporting on their own products.
- Sources disagree in places. See [the list of contradictions](docs/research/_contradictions.md).
- Thresholds marked "(judgement)" have no source.
- Model names, prices, limits and legal dates go stale. Skills keep them in `references/current-facts.md` and tell the agent to check the source live.

</details>

## Contributing

Issues and pull requests are welcome. The most useful report is a real case where a skill gave bad advice or did not start.

[Contribution guide](CONTRIBUTING.md) · [Report a security problem](SECURITY.md) · [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE) © narthanaj. Third-party notices are in [THIRD_PARTY.md](THIRD_PARTY.md).

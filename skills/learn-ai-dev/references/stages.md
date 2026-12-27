# Stages

Contents: stage 0, app builder, model builder, AI-assisted developer, moving between paths, sources.

**What this order is.** A synthesis of course syllabuses and practitioner advice. No controlled comparison was found showing that one order is best. The stages and exits are judgement. Skip any stage whose check the learner passes unaided.

Exits describe the artifact. Advancing also needs the unaided check in checkpoints.md. A skill written as `/name` must be started by the user.

## Stage 0: enough programming (all paths)

- **Learn:** read and change a small program, use a terminal, read an error message, write one test, save work in git, call an HTTP API.
- **Build:** a small script that fixes a real annoyance, with one test. Use the language of their real work; the model builder path needs Python.
- **Exit:** it runs from a clean start, and the test fails when the code is broken.
- **AI use:** ask it to explain. The learner writes the code.

## App builder

Ship something small early, then evaluate before adding parts.

| Stage | Learn | Build, with | Exit |
|---|---|---|---|
| A1 First feature | Tokens, context, prompts, structured output, refusals, cut-off replies, timeouts | One narrow feature on one model call: `/ship-llm-feature` | Each way the call can end has a tested outcome. Deployed, or runs locally |
| A2 Know if it works | Reading traces, naming failures, code checks before LLM judges, noise | A failure table and small suite: `error-analysis`, then `build-evals` | Reference outputs pass, known-bad ones fail, and one prompt change was compared fairly |
| A3 Give it knowledge | Full context versus search, keyword and dense search, recall, access rules | Search over a real corpus: `choose-approach`, then `/build-retrieval` | Every wrong answer in the set is traced to a stage |
| A4 Let it act | Tool design, loop limits, state, repeated side effects, what to keep in context | One bounded agent: `build-agent`, `engineer-context` for its long sessions, then `secure-agent` | It stops at every limit, its rules survive a shortened history, and high-harm calls are refused in code |
| A5 Run it for real | Tracing, canary, rollback, cost, incidents | `/release-ai-change`, then `/operate-ai-system` | A rehearsed rollback, one past answer traced to its versions, and a deliberate failure whose alert reached a person |
| A6 Expert | Choosing designs under quality, cost and risk limits; when tuning pays | A redesign judged on held-out tasks: `choose-approach`, then what the failures point to | The simpler option had a fair test, and cost is reported beside quality |

**Leave until needed:** training from scratch; fine-tuning, until prompting and retrieval have measurably failed; multiple agents, until one has.

## Model builder

University courses mostly share this spine: simple models, generalisation, optimisation, neural nets, transformers, then post-training. Pair each idea with a small hand-written part and a framework task scored on held-out data. fast.ai goes the other way: deploy a model first, add theory later. Offer that order to anyone who loses interest without a result.

| Stage | Learn | Build, with | Exit |
|---|---|---|---|
| M1 Honest baselines | Framing, splits, leakage, metrics, overfitting, linear models, boosted trees. Repair only missing maths: matrix shapes, chain rule, conditional probability | A tabular model: `/prepare-dataset`, then `run-ml-experiment` | Compared with a trivial baseline on an untouched test set |
| M2 Neural nets by hand | Gradient descent, backprop, initialisation, regularisation | A tiny autograd and small network, then the same in a framework: `run-ml-experiment` | Hand gradients match numeric ones, and one small batch can be overfitted |
| M3 Transformers | Tokenisers, attention, masking, sampling | A small GPT, written without pasting the reference | Shapes and causal mask are tested, and it overfits a toy text on CPU |
| M4 Believable experiments | Fair tuning budgets, seeds, intervals, ablations, data filtering | One comparison on a real question: `run-ml-experiment` | The verdict, which may be "cannot tell", rests on fresh-seed reruns |
| M5 Post-training | Masks, templates, SFT, preference tuning, RL with verifiers, distillation | A small open model tuned for one behaviour: `/post-train-model` | Compared with the well-prompted base on held-out generations |
| M6 Expert | Compute planning, serving, reproducing results | A paper reproduction or small full-stack model: `run-ml-experiment`, then `/serve-model` | Cost and result were predicted in writing before the main run, and any miss is explained |

Prove correctness on CPU with toy inputs before renting a GPU. Agree a spending cap before any paid run.

**Leave until needed:** convolutional nets, unless working with images; RL theory, until M5; multi-GPU training, until one device is the measured limit.

## AI-assisted developer

Raise delivery discipline and agent freedom together: tests and CI before hooks, skills and parallel agents.

| Stage | Learn | Build, with | Exit |
|---|---|---|---|
| D1 Own the code | Reading a diff, spotting plausible but wrong code, forming a hypothesis before asking for a fix | One small change written with AI | The learner can say what each part does and how it could fail |
| D2 Delegate with proof | Briefs, done-when checks, failing test first, shortcuts agents take | A real change: `delegate-with-proof` | The check was rerun outside the agent's context, and every requirement is marked |
| D3 Ready the repo | One runnable check, short instruction files, rules enforced by machine | A repo they own: `/agent-ready-repo` | The check fails on a planted error, and each guard has a blocked and an allowed case |
| D4 Extend and contain | Hooks, tools, sandboxing, untrusted content, vetting packages and MCP servers | One tool for a workflow first done by hand: `build-agent` for its design, `secure-agent` for its limits | Worst-case calls are refused, and legitimate ones work |
| D5 Work at scale | Pilots, migrations, upgrades, unattended runs, independent parallel work | A real migration or upgrade: `/maintain-with-agents` | The end-state check reports nothing left, or each leftover has a reason |
| D6 Expert | Measuring impact, agent cost against correctness, held-out tasks | A private benchmark of their own tasks: `build-evals`, then `/maintain-with-agents` for impact | One setup change was judged over repeated runs, with cost and a quality measure |

**Leave until needed:** several writing agents and unattended runs, until D2 is routine.

## Moving between paths

- An app builder whose failures point to tuning borrows M1 and M5.
- A model builder shipping to users borrows A5 and `secure-agent`.
- An AI-assisted developer adding an LLM feature borrows A1 and A2.
- Anyone using coding agents daily benefits from D1 and D2.

## Sources

- https://course.fast.ai/ (top-down order)
- https://karpathy.ai/zero-to-hero.html (bottom-up order)
- https://raw.githubusercontent.com/chiphuyen/aie-book/main/chapter-summaries.md (evaluation before prompting, retrieval and tuning)
- https://www.deeplearning.ai/courses/agentic-ai (evals from the first module)
- https://princeton-nlp.github.io/ai-agents/ (evaluation before agent design)
- https://introml.mit.edu/fall26/calendar (machine learning spine)
- https://eecs189.org/fa26/ (transformers, then post-training)
- https://introml.mit.edu/fall26/info (prerequisites)
- https://deeplearning.cs.cmu.edu/S27/index.html (hand-written part plus scored task)
- https://cs336.stanford.edu/ (language models from scratch, CPU first)
- https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/project.md (tracing and failure drills)
- https://github.com/mihail911/modern-software-dev-assignments (agent traces, tools, repo readiness, cost)
- https://johnguerra.co/classes/aiCoding_fall_2026/index.html (rigour and autonomy rising together)
- https://roadmap.sh/ai-engineer (AI engineer versus model builder)

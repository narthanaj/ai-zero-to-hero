# Staged rollout

Open at step 5 to choose stages, or earlier if the canary design affects the step 2 rules.

## Choose the stages

| Stage | Answers | Cannot answer |
|---|---|---|
| Offline gate | did known failures return? | do users benefit? |
| Internal use of the public build | is it usable, and odd in new ways? | how do real users behave? |
| Shadow | does it survive real inputs, load and cost? | how do users react to it? |
| Canary with control | is it worse for users now? | rare or slow harms |
| Wider stages | does it hold at peak and across slices? | long-term effects |

Skip a stage only with a reason in the record. Shadow says little about multi-turn behaviour, because the user is replying to the old version's answers.

For a system that acts, add an **autonomy** ladder: suggest, then act on a subset, then act widely. Move one rung at a time on evidence from the last one. Give it an "unsure" outcome that goes to the existing human process, and keep limits in code. Ramp found that users approve out-of-policy items, so do not count approvals as proof of correctness.

## Shadow safely

Shadow sends a copy of real requests to the new version and discards its answer. These rules are judgement, not findings.

- Stub every write tool. Otherwise the shadow acts on real users.
- Get the user's agreement to the extra spend, with a sampling rate and hard cap.
- Apply the live system's privacy rules. A new vendor receiving copied user data is a new data flow; clear it first in [governance.md](governance.md).
- Run it off the request path so it cannot slow or fail the live answer.
- Give both versions the same retrieved context and state, unless that is what changed.

## Design the canary

- **Size**: large enough to include the diverse requests that matter. Start small to catch crashes and refusals, then enlarge for quality. Derive the sample from the smallest harm you must detect (`build-evals`).
- **Unit**: assign and analyse by user or conversation. Counting each message as independent exaggerates certainty.
- **Control**: the same mix of traffic, on the old version, at the same time.
- **Metric window**: no longer than the canary. An hourly error rate can blame a 30-minute canary for earlier errors.
- **Duration**: include peak load, where performance faults appear, and at least one full agent task or session.
- **Stopping**: fix the review times beforehand. Harm triggers may stop it at any time; do not declare success early because one look was good.

Useful signals: verified task success, retry or rephrase rate, handoff to a person, complaints, refusals, format errors, time to first token, time between tokens, and run cost per successful task. A thumbs-up measures liking, and users liking the model is part of what misled the sycophancy launch.

## Too little traffic

When a canary cannot detect the harm that matters, say so and choose (judgement):

1. Release to named, consenting users and read every output.
2. Split users between versions over a longer period, with no other change.
3. Replay recent real inputs through both versions, with writes stubbed, and have people compare blind.
4. Keep a person approving consequential outputs until enough cases accumulate.

Record it as "limited release, no comparison possible", not "canary passed".

## What green evals miss

| Blind spot | Seen in | Countermeasure |
|---|---|---|
| A behaviour nobody measures | sycophancy release, 2025 | free use by testers; objections block |
| State that builds over time | cache bug in resumed sessions, 2026 | idle, long and compacted sessions |
| One prompt line hurting a broad skill | verbosity line, 2026 | broad suite and line ablation |
| Faults in the real serving path | routing error, 2025 | run evals through production; slice by route |
| Harm focused on a few users | sticky routing, 2025 | per-user and per-route slices |
| Experiments hiding a fault | same 2026 cache bug | a switch that disables all experiments |

A study of 20 Copilot candidates found no offline/online association that survived correction. It had few experiments, so it does not prove there is no link. To skip an online test on a strong offline result, first have a history of paired offline and online effects for that same kind of change.

## Roll back

Prepare a fast partial fix, such as a prompt patch, beside the full rollback: OpenAI's full reversion took about 24 hours.

Roll back without debate when a zero-tolerance violation or written trigger occurs. For an ambiguous signal, hold the stage and stop widening. After rolling back:

1. Confirm from traces that no request carries the new release ID, including queued jobs and open sessions.
2. Find records or messages the new version created that need repair. Ask the user before changing data or contacting people.
3. Add a case that fails on the bad version, and note why the gate missed it.
4. Start again at step 1 with a new release ID.

Keep the old bundle deployable until the new one has passed a full soak at 100% (judgement).

## Sources

- https://sre.google/workbook/canarying-releases/
- https://www.anthropic.com/engineering/april-23-postmortem
- https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues
- https://openai.com/index/expanding-on-sycophancy/
- https://builders.ramp.com/post/how-to-build-agents-users-can-trust
- https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product
- https://arxiv.org/html/2611.33314v1
- https://engineering.atspotify.com/2026/11/when-can-you-ship-on-offline-evals-alone

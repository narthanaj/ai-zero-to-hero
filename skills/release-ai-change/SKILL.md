---
name: release-ai-change
description: Take a prompt, model, retrieval, tool or config change from passing evals to full rollout, with a canary, attribution and a rollback you have run.
disable-model-invocation: true
argument-hint: "[the change to release]"
---

# Release an AI change

Outcome: a change released in stages, with every response traceable to a version and a rollback that has been run. This prevents harm you cannot attribute or undo.

**Short path.** If the change is low stakes, touches no tool permission, model, data flow or stored state, and a flag can revert it in minutes, do step 1, name one or two metrics to watch, run the evals, test the revert, ask before shipping, and watch through one busy period. Report as in step 6, with canary and control "not run (short path)", and skip the rest. If an eval fails, none exists, the revert does not work or the trace ID is missing, take the full path.

Keep one **release record**; each step adds to it. Link any decision, eval suite, context plan, run record, serving decision, retrieval or security report; name gaps.

## 1. Fix the version

- Put everything that shapes behaviour under one immutable release ID: prompt, exact model ID, effort and sampling settings, tool schemas, retrieval index and settings, context pruning, routing, code commit. Include defaults.
- Log that ID on every trace; read one to confirm.
- One change at a time; bundle only forced edits. On a first release, "old" is today's method or the feature off.
- If another canary or experiment is live on the same traffic, wait or exclude its users.

Changing the model, its version or its host: open [model-migration.md](references/model-migration.md) now. Before relying on an API behaviour, retirement or legal date, check [current-facts.md](references/current-facts.md) and its live source.

Open [governance.md](references/governance.md) before any data reaches a new model or vendor if the change alters purpose, users, data flow, vendor, model, licence, autonomy or disclosure, or if a high-stakes or EU-facing system has no triage yet. Otherwise link any existing triage.

**Done when** the record names the old and new release IDs, lists what differs, and shows a trace carrying the ID, or lists the missing ID as a blocker for any live traffic.

## 2. Write the rules before seeing results

Agree values with the user.

| Rule | Content |
|---|---|
| Ship margin | largest acceptable loss on the primary metric |
| Zero tolerance | safety, privacy and permission violations, never averaged in |
| Canary metrics | at most a dozen that users would notice, plus run cost per successful task |
| Rollback triggers | metric, threshold, window, who acts |
| Duration | at least one peak period and one full session or task length |

No validated number was found for canary size or soak time. Derive yours from traffic and harm, labelled "(judgement)".

**Done when** every rule has a value and an owner, and was written before the comparison ran. If not, the record says so.

## 3. Pass the gate

Estimate the run cost, agree a cap with the user, and stub or sandbox every write tool.

1. Run old and new on the same cases. If no trusted suite exists, call `build-evals` first (also for intervals and sample sizes).
2. Take the interval for new minus old, where higher is better. All of it above minus the margin: **pass**. All of it below: **block**. Straddling: **inconclusive**, so add cases or ask the user to accept a smaller canary. Missing cases or infrastructure errors: **incomplete**, so rerun.
3. Also run a broad suite, on every model that serves this prompt. If that suite drops, or few prompt lines were added, remove each added line and rerun. Record anything skipped for budget.
4. Test long, compacted, and idle-then-resumed sessions on the build users get.
5. Have people use it. Resolve objections in writing.

If the change adds a tool, permission, data source or untrusted input, call `secure-agent`.

**Done when** every model is a pass, or inconclusive with the user's recorded acceptance of a smaller canary; and the record names who used the build with every objection resolved, or says "no human testing" with the user's acceptance. Anything else: record blocked and go to step 6.

## 4. Rehearse the rollback

Use staging, or a flag on test accounts. Restore the **whole bundle**.

- Start a conversation on the new version, roll back, and continue it. Stored history or reasoning blocks may not load on the old version.
- Confirm the old model, index and schema still exist with capacity. Build a new index beside the old one and switch an alias.
- List side effects rollback cannot undo, such as sent messages. Limit them in the canary.

**Done when** the record has the command, time taken and who can run it, with evidence it worked on an in-flight conversation if any exist. If it failed, fix and rerun. If it could not run, say why and ask the user to accept the risk. If it stays broken or they decline, record blocked and go to step 6.

## 5. Canary, then widen

Ask the user before the first live traffic and before each widening. If they decline, record held and go to step 6. Open [staged-rollout.md](references/staged-rollout.md) to choose stages, for shadow mode, or when traffic is too low for a comparison.

- Compare with a **concurrent control**, assigned by user or conversation.
- Also check absolute limits: a shared fault degrades both groups.
- Slice by model, route, region and session age. Read real outputs.
- When a trigger fires, roll back first, then call `error-analysis` if the cause is unclear. A fix is a new bundle: return to step 1.

**Done when** each stage that ran has canary and control figures (or "no comparison possible") against the step 2 rules and a recorded decision: widen, hold or roll back.

## 6. Hand over

Report the release ID, gate verdict, canary versus control, offline beside online change, the rollback command and how long the old version stays available, and what was not tested. Write "none detected, able to detect X", not "no regression".

Turn each new failure into an eval case. For monitoring, suggest `/operate-ai-system`.

**Done when** the record says whether the change is at 100%, held, rolled back or blocked, and why.

## Teach

After the step 2 rules are agreed and before showing step 3 results, ask once: "If every eval passes, which harm could this change still cause users?" Reveal it with the session and tester results. Skip on "just ship".


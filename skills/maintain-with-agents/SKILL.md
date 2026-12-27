---
name: maintain-with-agents
description: Use agents to migrate code, upgrade dependencies, change infrastructure or work an incident on existing software, with proof at each step.
disable-model-invocation: true
argument-hint: "[migration, upgrade, infrastructure change or incident]"
---

# Maintain with agents

Outcome: the old thing is gone, the new thing is proven, and nobody was surprised on the way. This skill prevents stalled migrations, upgrades that never happened, infrastructure changed from the wrong state, and "recovered" claims made too early.

**Service is down or degraded now:** open [incidents.md](references/incidents.md) and follow it instead of the steps below. If the fault is in model output, suggest `/operate-ai-system`.

**Only measuring whether agents pay off:** follow [measuring-impact.md](references/measuring-impact.md) instead of the steps below.

**On every path**, ask the user before pushing, opening pull requests, spending on a bulk run, or anything that cannot be undone. Every infrastructure change, pilots included, goes plan, approve that exact plan, apply. The agent applies only outside production, with credentials limited to that environment. In production its credentials are read-only, and a person or the existing CI pipeline applies. A person runs every replace or destroy, everywhere.

**Short path.** For a patch or minor upgrade, or a mechanical edit across a handful of files, do the whole job as one unit: check the end state, record the baseline, edit, rerun every check, search for leftovers. Skip steps 3 and 4. Infrastructure changes never take the short path.

## 1. Define the end state

Write a command that answers "is anything left?", such as a search for the old API, a compiler or lint rule that bans it, or the version the lockfile resolves to. Run it now: it should report work to do. If it already reports none, check it against one known old usage before believing it.

Then open the reference for the job:

| Job | Open |
|---|---|
| Same change across many files or repos | [migrations.md](references/migrations.md) |
| New version of a library, runtime or framework | [dependency-upgrades.md](references/dependency-upgrades.md) |
| Terraform, Kubernetes, cloud, DNS, IAM or a live database | [infrastructure.md](references/infrastructure.md) |
| Any of these, when the user also wants the impact measured | measuring-impact.md too, now, because its baseline cannot be recovered later |

A job can need more than one reference. Split the job so that code and infrastructure changes ship and roll back separately.

**Done when** the end-state check runs and reports the current gap, or the user has accepted a written manual check because no command can express it. If the check is sound and nothing is left, report the check, command and output, and stop.

## 2. Record the baseline and the inventory

- Save build, type, test and lint results before any edit, including failures that already exist. If nothing covers the code about to change, add characterization tests first. If the repo has no single check to run, suggest `/agent-ready-repo`.
- List every site with search, AST or type tools, not from the model's reading. Include aliases, re-exports, wrappers, generated code, config, scripts, CI and docs. Over-collect, then class each site: migrate, irrelevant, or needs a human.
- If docs or an instruction file disagree with the code, follow the code and report the mismatch. The exception is a doc that describes this migration.

**Done when** the baseline is saved, and every site has a class or, for infrastructure, every resource expected to change is listed.

## 3. Pilot

Use a codemod where the pattern is regular and the agent only for the irregular rest. Run the full path on a small, varied sample that includes an ugly case, then read the diffs yourself. For infrastructure, the pilot is a non-production environment.

**Done when** the pilot units pass their checks and the user has seen one finished diff, or the pilot could not run and the user accepted that risk.

## 4. Run in units

A unit is one independently revertible change with its own check; for infrastructure, one plan. Call `delegate-with-proof` per unit. For bulk edits, run the scripted loop in migrations.md instead, and call `delegate-with-proof` for the loop script and each pull-request shard. Add these rules:

- Track every unit's state in a file on disk, so a new session continues instead of declaring victory.
- Validate cheapest first and stop at the first failure: an edit exists, it parses, it builds, tests pass, lint passes.
- Compare each diff with the request. A change that passes CI but is wrong or oversized is the worst outcome, because reviewers trust it. Reject unrelated refactors and disabled tests.
- Open pull requests only as fast as their owners review them.
- Cap retries. When a unit keeps failing, change which files are in context before rewording the prompt, then hand it to a person with the best draft and the error.

**Done when** every unit is marked merged, applied, ready for review, planned but not applied, or needs a human with the reason.

## 5. Prove the end state

Remove temporary shims, flags and dual paths, or give each an owner and a removal date. After that last edit, rerun the step 1 check and the whole baseline suite, then report:

```
End state: check, command, output; each leftover with its reason
Baseline vs now: new failures, or none
Tests changed, skipped or deleted: each with its reason, or none
Needs a human: unit, reason, best draft
Approvals: action, who, when
Temporary code: owner, removal date, or none
Job-specific: advisories, overrides, ignored peer warnings (upgrade); post-apply plan and service check, or "planned, not applied" (infrastructure)
Impact: report attached, or not measured
Not checked: ...
```

**Done when** the end-state check reports nothing left or every leftover has a reason, and there are no unexplained new failures. Otherwise report "partly done" with the count remaining.

## Teach

After the pilot plan is agreed, ask once: "Which will hold this job up: the easy bulk, the hard tail, or review?" Reveal the answer with the unit counts from step 4. Skipping is free; on "just ship", ask nothing. Ask nothing during an incident.

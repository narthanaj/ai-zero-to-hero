# AI incidents

Open this when a live AI system is harming users, overspending or suddenly worse. Contain first, then diagnose. Ask no teaching questions during an incident.

## 1. Contain

Pick the smallest action that stops the harm. Show the user the exact action, its effect and how to undo it, and get approval before touching production.

| Symptom | First containment |
|---|---|
| Runaway loop or spend | Stop the runs, then lower the hard cap or disable the job. Revoke the key only if stopping fails: it breaks every caller |
| Agent taking harmful actions | Revoke its write tools or credentials; keep read access if useful |
| Injection or data leak | Disable the exposed path, rotate exposed credentials, preserve evidence, then call `secure-agent` |
| Quality dropped after a change | Roll back the newest suspect release |
| Provider outage or overload | Switch to a fallback that has passed your evals; otherwise degrade openly |
| Harmful tone or behaviour | Prompt patch as a stopgap, with the full rollback prepared alongside |

- Before rolling back, save affected trace IDs, release IDs and configuration, so the evidence survives.
- Roll back the whole bundle: prompt, model, tool schemas and context policy. Check that conversations in progress can still be read by the old version.
- If no rollback exists or the user declines one, reduce exposure: a feature flag, less traffic, or a human in the loop.

**Done when** the harm metric is falling on live traffic, the harmful path is confirmed closed (a harmless test request is refused, the job is stopped, the old credential is rejected), or the user has accepted the remaining harm in writing.

## 2. Build one timeline

Put complaint rate and outcome metrics on one axis with every change to: prompt, model ID or alias, effort and defaults, context pruning and caching, tools, index, routing, provider, infrastructure, client version and experiments. Include changes made by vendors and other teams.

Treat complaints as evidence even when evals are green. Two Anthropic postmortems, and OpenAI's on sycophancy, describe regressions that offline evals missed.

**Done when** every change in the window is listed, and sources you could not check are named.

## 3. Slice before calling it noise

Compare affected and unaffected requests by release, route, region, provider, hardware pool, platform, session age, resumed or compacted, and user.

- **Harm concentrated on a few users**: suspect sticky routing.
- **Long, idle or resumed sessions only**: suspect context pruning or cache handling. One such bug passed review, tests and internal use, then took over a week to confirm.
- **Cost up and quality down together**: suspect context being dropped or rebuilt each turn, which also breaks the cache.
- **No change on your side**: check a moving model alias, the gateway's provider or quantization, and the provider's status page.
- **Vague, inconsistent complaints**: suspect several overlapping causes. Three staggered changes once looked like one broad decline.

**Done when** each affected slice is named with its size, or slicing was impossible and the missing field is recorded.

## 4. Reproduce and confirm

1. Use the exact public build and production path with **experiments off**. Unrelated experiments hid the cause in one of these incidents.
2. Replay the affected inputs on the suspect and previous versions, several times each. Temperature 0 does not make a served model deterministic, so compare rates and not single outputs. Stub tools that have side effects, and cap the spend.
3. Change one variable at a time. For a prompt, remove the added lines one by one.
4. Keep looking until every slice is explained. One confirmed cause does not rule out a second.

Use the `diagnosing-bugs` skill if installed for faults in ordinary code around the model.

**Done when** each slice has a confirmed cause, or is listed as unexplained with an owner.

## 5. Fix, prove, close

- Write an eval or test that fails on the bad version and passes on the fix. For a statistical failure, compare rates over repeated runs.
- Suggest `/release-ai-change` for the permanent fix.
- After the fix, check live traffic by slice, and repair what remains: bad records, queued work, poisoned memory or cache entries, users to notify.
- Record why the existing evals and alerts missed it, and close that gap.

**Done when** the affected slices are back to normal on live traffic, the new test separates bad from fixed, and the record below is complete. Otherwise report "contained, not resolved" and name what is open.

```
Impact: who, how many, from when to when
Containment: action, time, approver
Causes: slice -> confirmed cause and evidence, or unexplained
Test added: result on bad version / on fix
Why it was missed: evals, alerts
Clean-up and follow-ups: owner, date
```

## Sources

The containment table and slice hints combine these incidents with this pack's judgement.

- https://www.anthropic.com/engineering/april-23-postmortem (2026)
- https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues (2025)
- https://openai.com/index/expanding-on-sycophancy/ (2025)
- https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/
- https://arxiv.org/html/2610.00648 (repairs that did not last)

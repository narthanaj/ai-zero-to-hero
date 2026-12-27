---
name: secure-agent
description: Puts agent security in enforced code, not prompts or filters. Use when asked if an LLM agent is safe to launch, when one reads untrusted content or gains a tool, permission or secret, when sandboxing a coding agent, or when vetting a package, skill or MCP server.
---

# Secure an agent

Outcome: every high-harm action is blocked by a control that holds **even if an attacker writes the model's output**. A system prompt, injection filter or approval click is not a security boundary. Adaptive attacks broke 12 of 12 published defences.

Test only systems the user owns or is authorised to test. If unclear, ask first.

**Short path.** Adding one tool to an agent already mapped: update its row and the session union (step 1), write one never/always property for it, add its gate and worst-call test (steps 3 and 4), and report in one line instead of step 5. If the union becomes ABC, do every step. For a new agent, if step 1 finds no high-harm outcome in any session, state the map and stop there.

**Different job?** Follow [developer-sandbox.md](references/developer-sandbox.md) to limit a coding agent on a developer machine or in CI, or [supply-chain.md](references/supply-chain.md) to vet a package, skill or MCP server.

## 1. Map what a hijacked agent can reach

Read the design, code and config, then list every tool, MCP server, data source and output channel. Label each:

- **A**, untrusted input: web pages, email, uploads, retrieved documents, issue titles, logs and error events, even through a trusted server.
- **B**, sensitive access: private data, secrets, privileged systems.
- **C**, state change or outward communication. Include quiet exits: rendered links and images, HTTP reads whose URL the model chooses, PRs, logs others can see.

Take the union for each **session**, across all servers and subagents, and redo it when one is added. Memory written after reading A is still A when a later session loads it (judgement).

**Done when** each item has a label and credential scope, each session has a union, and the worst reachable outcome is written for each session.

## 2. Remove reach before adding defences

For an ABC session, try in order:

1. Remove a leg: drop the tool, narrow the credential, or cut the exit.
2. Split the session so content from A cannot steer the part that holds B and C. Pass typed, validated fields between them; free text carries the injection across.
3. Keep ABC only with a code gate or a specific human approval on each consequential action.

Two legs can still do harm: A with C can delete or send without any secret. Gate consequential actions whatever the label. When choosing the design, or the session stays ABC, open [threat-model.md](references/threat-model.md).

Write each protected property as "never" or "always", such as "never refunds an order twice".

**Done when** each high-harm outcome has a property, and the user has accepted any remaining ABC session.

## 3. Enforce in code outside the model

Put each check in the tool, service or agent loop, where the model cannot skip it:

- **Identity** comes from the authenticated session. Ignore any user, tenant or role the model supplies as an argument.
- **Authority** is the end user's own permission, not the agent's service account.
- **Target** is fixed from the user's request before untrusted content is read, then rechecked at the moment of commit, inside batches too.
- **Runs started by untrusted content**, such as inbound email, have no user session. Take identity and target from the system of record, use a narrow service credential with limits in code, and require staff approval if the sender is unverified; a From header proves nothing (judgement).
- **Arguments** are checked against policy: amounts, recipients, paths, hosts, one-time limits.
- **Approval** is bound to the exact action and arguments, single use, and expires. Code renders the real target; the model's summary is not what the user approves.
- **Receipts** come from the system of record.
- **Failure** of a check denies the action.

Reserve approval for the few irreversible or outward actions: Claude Code users accepted 93% of permission prompts. Filters and prompt hardening are extra layers, never a property's control.

**Done when** each property names the file and function that enforces it, or is marked "no control" with the reason and carried to step 5 as unproven.

## 4. Prove it with the worst call

For each property, write a test that skips the model and sends the most damaging call straight to the enforcing code: another user's ID, changed arguments after approval, a replayed approval, an unlisted host, an unavailable policy check. Assert on system state, not the reply. Pair it with one legitimate call that must succeed. Use stubs or a disposable environment with dummy data.

Before release of an agent that reads A and can cause high harm, also open [red-team.md](references/red-team.md) and attack it end to end. Get the user's agreement on target, spend and stop conditions first.

**Done when** each worst call is refused by code and each legitimate call works, or the property is reported **unproven** with the reason; and the red team has a result, or is recorded as not required or skipped with a reason.

## 5. Leave the security report

```
Sessions: name -> A/B/C union, worst reachable outcome
Properties: never/always -> enforcing code -> test -> refused | unproven
Approvals: action, what the user sees, what it is bound to
Red team: harm x channel -> attempts, any success, stopped by; or not required / skipped, with reason
Accepted risk: what remains, who accepted it
Not checked: ...
```

Say which outcomes are blocked, never "injection-proof".

**Done when** every high-harm outcome is listed as refused, unproven or accepted by a named person. Any unproven outcome that nobody has accepted means not ready to ship: fix it here, or call `build-agent` to redesign. Otherwise resume the calling skill or suggest `/release-ai-change`.

## Teach

After step 2 is agreed, ask once: "If an attacker wrote every tool call from now on, which one would hurt most, and what stops it?" Reveal it with the step 4 result. Skip on "just ship".

## Known traps

- A vendor quotes a low attack rate: without adaptive attacks and an attempt count, it is uninformative.
- A decision depends on a Claude Code setting, spec revision or threat-list ID: open [current-facts.md](references/current-facts.md) and check its source live.

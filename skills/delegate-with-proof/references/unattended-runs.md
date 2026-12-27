# Unattended runs

Open before starting a coding run that nobody will watch, or one that spans several sessions. Most evidence here is vendor case studies on new projects, so pilot on your own repo.

A single bounded task needs only the preflight, the bounds and step 4 of the skill. Checkpoints and the pilot are for runs with several items or sessions.

## Preflight

Write down five answers. A missing answer means the run is not ready:

1. **What is done?** The task or list of items, each with a check.
2. **How does it check itself?** The agent will optimise for this check, so a weak one yields the wrong thing, well made.
3. **What may it touch?** Paths, commands, network, credentials.
4. **What stops it?** The bounds below.
5. **Who signs off?** A named person approves merge or deploy.

Keep ambiguous, security, authentication and production-critical work attended. Prove the workflow by hand before scheduling it.

## Bounds

Set these outside the prompt, in the harness or a wrapper script. A boundary stated only in conversation can be lost when the context is compacted.

- **Turns, wall-clock time and spend**: a hard cap on each. Estimate from the pilot if there is one, and agree the spend with the user.
- **Repeated failure**: three consecutive errors from one tool, or the same step repeated without change, ends the attempt. Three is practitioner guidance, not a measured threshold.
- **No progress**: stop after two sessions with no newly passing item (judgement).

Isolation is separate from these bounds. Run in a container or VM with no real credentials, and call `secure-agent` (its `developer-sandbox.md`) to set it up and prove it. Keep branch protection on the server.

A Stop hook that demands a passing check is useful but not absolute: Claude Code can override it after repeated blocks. See [current-facts.md](current-facts.md). CI and branch protection remain the gate.

## Checkpoints

State must survive a lost context, so keep it on disk:

- a setup script that starts the app from a clean checkout;
- a JSON item list, each with its check and `"passes": false`; the check runner sets `passes` after the check succeeds, and the agent cannot edit the checks or the flag. If the harness cannot enforce that, treat the flag as a claim only;
- a progress log with decisions, failed approaches and the next action.

Every session follows the same loop:

1. Read the log, item list and git history.
2. Start the app and run a smoke test. Repair breakage before new work.
3. Do one item and verify it end to end through the real interface.
4. Run the item's check through the runner, which sets `passes`. Save the evidence, update the log, and commit on the run's own branch.

Get approval for commits on that branch during preflight. Commit before risky shell steps, because Claude Code checkpoints do not restore files changed only by a shell command.

When the agent would have to guess about something later items depend on, it records the question, then moves to an independent item or stops.

Keep test output short, with details in a log file and each failure on one searchable line. Offer a quick sampled test mode for iteration, and run the full suite at checkpoints.

## Pilot, then scale

1. Run three items while watching (judgement on the number). Fix the brief, not just the output.
2. Set a tiny cap once and confirm the run ends with its state saved.
3. Kill it midway and confirm a fresh session finds the next item from the files alone.

**Ready to leave when** the five answers are written, caps and boundaries were seen to work, and any required pilot passed.

Add a separate evaluator only when the work exceeds what the agent does reliably alone. Agree its criteria before code is written, and compare its verdicts with a person's, since evaluators are lenient by default. After a model upgrade, remove one harness part at a time and keep only what still helps.

## On return

Read the item list as claims. Rerun the checks for a sample of passing items, diff the list for edited or removed checks, search for test tampering, and run the full suite. A later session may see progress and declare the whole job done.

**Done when** every passing item has saved evidence, the full suite was rerun, and the named person approved the merge or deploy.

## Sources

- Long-running harness: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- Evaluators and removing scaffolding: https://www.anthropic.com/engineering/harness-design-long-running-apps
- Verifiers, output and sampled tests: https://www.anthropic.com/engineering/building-c-compiler
- Consecutive error cap: https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-09-compact-errors.md
- Repetition and missed termination: https://arxiv.org/html/2503.13657v3
- Triage for background agents: https://docs.github.com/en/copilot/tutorials/coding-agent/get-the-best-results
- Claude Code best practices: https://code.claude.com/docs/en/best-practices

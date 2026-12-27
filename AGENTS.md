# Working on this pack

A pack of 19 agent skills for AI development: building AI systems, and building software with AI. Everything ships from `skills/`. Evidence lives in `docs/research/` and is never loaded by a skill.

## Authoring standard

**Evidence.** Every rule a strong model would not follow by default traces to a finding in `docs/research/`. Where a finding is marked CORRECTED, use the corrected wording. Leave out UNVERIFIABLE claims. A "not checked" finding may support a rule, but leave out its numbers unless you open the source yourself and it agrees. Label a threshold with no source "(judgement)". Standard formulas need no finding, only a named method. Run any tool command you did not take from a finding or official docs before shipping it. Where sources conflict (see `docs/research/_contradictions.md`), say so in one clause or leave the claim out. A number appears only when it changes a decision, with its purpose beside it.

**Shape of `SKILL.md`**, 2 to 6 KB:

1. Frontmatter: `name` (same as the folder), `description` (at most 300 characters), and `disable-model-invocation: true` for user-invoked skills. Those also need `agents/openai.yaml` with `allow_implicit_invocation: false`, which is how Codex reads the same rule. Optional: `argument-hint`.
2. One or two sentences: the outcome, and the failure this skill prevents.
3. **A short path**: one or two sentences saying when the full steps are not worth it, what to do instead, and which steps are skipped.
4. Numbered steps. Each ends with **Done when**, a condition another person could verify (they need not perform it). It must be reachable on every path the skill allows, including "skipped, with a reason" and "could not run". An early exit names the step it goes to.
5. Decision rules and known failures, placed beside the step they affect.
6. **Teach**: one prediction question tied to the decision this skill turns on, and the moment to reveal the answer.
7. Pointers to `references/*.md`, each stating when to open it. Anything a reference asks for must be producible at that step and have a place in the skill's output.

**Live systems.** A step that runs the user's real system, spends money, or changes shared state says how to sandbox, stub or cap it, and asks the user before anything that cannot be undone.

**Descriptions.** Model-invoked: say what it does, then "Use when" with one trigger per distinct case. User-invoked: one plain line for the human.

**References.** One level deep, inside the skill's own folder, 2 to 8 KB each. Over 100 lines needs a table of contents. End with a short Sources list of URLs.

**Facts that age** (model IDs, API limits, prices, tool versions, legal dates) go only in that skill's `references/current-facts.md`, as a table: fact, value, source, checked, recheck by. The skill tells the agent to check the source live before a decision depends on one.

**Teach rules.** At most one question per task, asked after a plan is agreed or just before a result is revealed; never mid-edit or during an incident. Skipping is free. If the user says "just ship", ask nothing.

**Stack.** Name no required language or framework. Detect what the project uses and follow it. Prefer official docs over memory for any SDK call.

**Prose.** Plain, direct, positive instructions. Cut any sentence that would not change what the agent does. No em-dashes. Write in this pack's own words; copy nothing from other packs.

## Call graph

Model-invoked: `choose-approach`, `error-analysis`, `build-evals`, `build-agent`, `secure-agent`, `run-ml-experiment`, `delegate-with-proof`, `engineer-context`.

A skill may tell the agent to call a model-invoked skill. A user-invoked skill can only be suggested to the user, as `/name`. Outside skills (`tdd`, `code-review`, `diagnosing-bugs`, `grilling`, `research`) are optional: write "if installed" and state the fallback.

Each topic has one home. Link to the skill that owns it rather than restating it.

**Links.** Place a link at the step where the need appears, and only if it changes what someone does next. Every skill leads somewhere, is reached from another working skill, and has a row in `ask-ai-hero`. The short form `/name` also works in a plugin install.

**Hand-offs.** A skill looks first for an earlier result and leaves its own under one fixed name:

- Main flow: decision, failure table, eval suite, context plan, retrieval report, security report, release record, operations report
- Model work: data record, run record, serving decision
- Coding: proof report

Read the saved result, not the whole earlier conversation. A missing result never blocks a skill: it continues and says what was missing.

## Checks

- `scripts/lint` after every change. It also checks the links between skills.
- GitHub runs `scripts/lint` on every pull request, and checks that `evals/` matches `scripts/make-evals.py`.
- `claude plugin validate . --strict` after touching either manifest.
- `node --test` after touching `installer/`. The installer has no dependencies, and must never replace a file it did not write unless the user passes `--force`.
- On each release, raise `version` in both `package.json` and `.claude-plugin/plugin.json`, and add an entry to `CHANGELOG.md`. Installed copies only update when the version changes. Keep `version` out of `marketplace.json`.
- `scripts/link` symlinks each skill into `~/.claude/skills`.
- A skill is "tested" only after `claude plugin eval` shows it beating the no-skill baseline. Record results in `evals/RESULTS.md`.

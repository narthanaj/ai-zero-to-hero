# Working on this pack

A pack of 18 agent skills for AI development: building AI systems, and building software with AI. Everything ships from `skills/`. Evidence lives in `docs/research/` and is never loaded by a skill.

## Authoring standard

**Evidence.** Every rule a strong model would not follow by default traces to a finding in `docs/research/`. Where a finding is marked CORRECTED, use the corrected wording. Leave out UNVERIFIABLE claims. Label a threshold with no source "(judgement)". Where sources conflict (see `docs/research/_contradictions.md`), say so in one clause or leave the claim out. A number appears only when it changes a decision, with its purpose beside it.

**Shape of `SKILL.md`**, 2 to 6 KB:

1. Frontmatter: `name` (same as the folder), `description` (at most 300 characters), and `disable-model-invocation: true` for user-invoked skills. Optional: `argument-hint`.
2. One or two sentences: the outcome, and the failure this skill prevents.
3. Numbered steps. Each ends with **Done when**, a condition someone else could check.
4. Decision rules and known failures, placed beside the step they affect.
5. **Teach**: one prediction question tied to the decision this skill turns on, and the moment to reveal the answer.
6. Pointers to `references/*.md`, each stating when to open it.

**Descriptions.** Model-invoked: say what it does, then "Use when" with one trigger per distinct case. User-invoked: one plain line for the human.

**References.** One level deep, inside the skill's own folder, 2 to 8 KB each. Over 100 lines needs a table of contents. End with a short Sources list of URLs.

**Facts that age** (model IDs, API limits, prices, tool versions, legal dates) go only in that skill's `references/current-facts.md`, as a table: fact, value, source, checked, recheck by. The skill tells the agent to check the source live before a decision depends on one.

**Teach rules.** At most one question per task, asked after a plan is agreed or just before a result is revealed; never mid-edit or during an incident. Skipping is free. If the user says "just ship", ask nothing.

**Stack.** Name no required language or framework. Detect what the project uses and follow it. Prefer official docs over memory for any SDK call.

**Prose.** Plain, direct, positive instructions. Cut any sentence that would not change what the agent does. No em-dashes. Write in this pack's own words; copy nothing from other packs.

## Call graph

Model-invoked: `choose-approach`, `error-analysis`, `build-evals`, `build-agent`, `secure-agent`, `run-ml-experiment`, `delegate-with-proof`.

A skill may tell the agent to call a model-invoked skill. A user-invoked skill can only be suggested to the user, as `/name`. Outside skills (`tdd`, `code-review`, `diagnosing-bugs`, `grilling`, `research`) are optional: write "if installed" and state the fallback.

Each topic has one home. Link to the skill that owns it rather than restating it.

## Checks

- `scripts/lint` after every change.
- `claude plugin validate . --strict` after touching the manifest.
- `scripts/link` symlinks each skill into `~/.claude/skills`.
- A skill is "tested" only after `claude plugin eval` shows it beating the no-skill baseline. Record results in `evals/RESULTS.md`.

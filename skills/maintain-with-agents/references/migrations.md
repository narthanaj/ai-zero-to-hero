# Migrations

Open for the same change across many files or repos. It adds detail to steps 2 to 5 of the skill.

## What to expect

Airbnb migrated about 3,500 test files: 75% finished in the first 4-hour bulk run, 97% after four more days of tuning, and the rest took another week by hand. In Google's ID migration, about a quarter of changes were written entirely by people. Tell the user early that a fast start does not predict the finish date, and reserve human time for the tail.

## Choose the tool per site

| Site | Tool |
|---|---|
| Regular syntax change | Codemod or AST rewrite |
| Needs local judgement | Agent, one site or file at a time |
| Changes a public contract, stored data or security behaviour | Person decides; agent may draft |

Finding sites is always a tool's job. Marking many locations in one prompt sometimes did worse than marking one, so start small and widen only if the pilot shows no loss.

## State file

One row per file, as CSV or JSON, updated by the script and not by the agent's say-so:

```
file, owner, class, stage, attempts, last_error_group, pr, note
```

`stage` is the last gate passed: `todo`, `edited`, `parses`, `builds`, `tests`, `lint`, `review`, `merged`, or `human`. This makes "rerun everything stuck at tests" a filter.

Reject at the cheapest gate: an empty diff, a whitespace-only diff or a file that no longer parses should never cost a build. Add one question before the build: was this change needed here at all?

## Retry

Each retry gets the current file and the exact current error, not the history of failed attempts. Start with a cap of 10 per file: Airbnb's simple and medium files mostly passed within that. This is an automated loop with fresh context each time; in an ordinary conversation, `delegate-with-proof` stops after two failed corrections.

Agree a spend cap with the user from the pilot's cost per file before the bulk run.

## Work the tail

1. Run every file once before tuning anything.
2. Group failures by cause, largest group first.
3. Sample 5 to 10 files from one group. Fix the script, the prompt or, most often, the files given as context: the source under test, a sibling already migrated, a good example from this repo.
4. Prove the fix on the sample, then sweep all remaining files.
5. Stop when a sweep clears little. Hand the rest to people with the best draft and its error.

## Behaviour must not move

- Compare the number of tests collected and skipped before and after, not only the pass result. A migrated suite can pass by running less.
- Compare coverage with the baseline. For each changed assertion, check that it still fails when the behaviour breaks; sample this if there are many.
- For logic or data paths, run old and new side by side on the same inputs and compare outputs. Agree which differences are acceptable before looking.
- Stored data: use expand, migrate, contract. Add the new shape, write both, backfill, switch reads, and only then remove the old shape. Each stage deploys and rolls back alone. The contract stage needs the user's approval and a restore-tested backup.

## Pull requests

- Shard by code owner and keep each one revertible alone.
- Cap open pull requests at what owners actually review in a week (judgement). Review, not generation, was the bottleneck in one Google migration.
- Do not mix hand edits with bulk output; reviewers read them differently.
- Once a directory is clean, turn on a lint rule or CI check that blocks the old pattern, or new code will reintroduce it while the migration runs.

## Sources

- https://airbnb.tech/infrastructure/accelerating-large-scale-test-migration-with-llms/
- https://arxiv.org/html/2504.09691v1 (Google ID migration)
- https://arxiv.org/html/2501.06972 (Google experience report)
- https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3

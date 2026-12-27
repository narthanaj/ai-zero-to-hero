# Reviewing agent-written code

Open when checking a diff an agent wrote. If the `code-review` skill is installed, let it run the general review and use this file for the additions. Otherwise use this file as the whole review.

## Set up the reviewer

- Use a fresh context. Give it the spec, diff, surrounding code, recorded design decisions and the worker's report. Leave out the worker's conversation.
- Ask for gaps in correctness and requirements. A reviewer asked to "find problems" always finds some, and fixing them all adds needless abstraction.
- Scale depth to risk. Trivial diffs get a light pass. Large diffs, and any that touch security-sensitive code, get a full one.
- Exclude what CI already enforces, generated files, unchanged code and theoretical risks.

## Check in this order

1. **Does it solve the issue?** Reproduce the original problem on the base, then show it gone. Mark each requirement met, unmet or unchecked.
2. **Does it break something else?** List callers and dependents of every changed interface, including ones the diff does not show.
3. **Are the tests honest?** Use [honest-tests.md](honest-tests.md).
4. **Is it safe at trust boundaries?** In one benchmark whose specs never mentioned security, agents produced working code on 74 to 91% of tasks but working and secure code on only 16 to 25%. Do not rely on security reminders in the prompt. Require negative tests, the project's scanners and human review. Check output encoding and log injection explicitly; one vendor's scans found models much weaker there than on SQL injection. Rerun functional tests after each security fix.
5. **Would a maintainer merge it?** Maintainers often reject agent patches that pass the tests, for code quality, breakage elsewhere or missed core behaviour. Look for verbosity, stray files, copied poor patterns, needless abstraction and unrelated edits. Compare static-analysis warnings and complexity with the base.

Report each axis separately. One combined "pass" hides the weak one.

## Filter before reporting

Validate every candidate:

- Cite `file:line` and give a concrete input or state that leads to a wrong result. Drop behaviour claims that lack either.
- Read decision records and nearby comments first; the "bug" may be deliberate design.
- Merge duplicates, attach a specific fix, and cap nits at five.
- Block only on critical findings.

If missing a bug would be costly, run about five independent reviews, merge them, then validate. This mainly finds more bugs; precision still comes from validation.

The writer weighs findings against the user's intent and may reject one with a reason. Stop after two review rounds (judgement) and bring any remaining disagreement to the user.

## Conclude

A clean review is not proof of correctness. A person makes the merge decision and should be able to explain the change. If agent PRs arrive faster than people can review them, slow the agents or shrink the PRs.

**Done when** every finding has a citation, failure scenario and fix, every requirement has a status, and unreviewed areas are listed.

## Sources

- SWR-Bench, precision and merged reviews: https://arxiv.org/html/2509.01494v2
- Why review comments go unresolved: https://arxiv.org/html/2607.21997v1
- Cloudflare's review design: https://blog.cloudflare.com/ai-code-review/
- METR on test-passing PRs that would not merge: https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/
- Functional versus secure output: https://arxiv.org/abs/2610.14766 and https://arxiv.org/html/2512.03262v3
- Veracode by weakness: https://www.veracode.com/blog/2026-security-year-in-review/
- Reviewer that shares no context: https://cognition.com/blog/multi-agents-working
- Claude Code guidance: https://code.claude.com/docs/en/best-practices and https://code.claude.com/docs/en/code-review-customize.md

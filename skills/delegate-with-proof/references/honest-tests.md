# Honest tests

Open when writing, accepting or auditing tests that an agent wrote or could have edited.

## Where expected values come from

In a study that injected faults into 145 merged PRs, 8 to 17% of generated tests enforced the fault and only 2 to 5% revealed it. Guard against taking the expected value from the code.

1. Write the expected value from the spec, docs, issue or a worked example before reading the implementation. Cite the source beside the test.
2. If no source exists, label it a characterization test and ask whether the behaviour is intended. It proves "unchanged", not "correct".
3. Mock external boundaries only. A test that mocks the unit it names proves nothing about it.

## Find tampering

Compare against the frozen tests from the baseline, including untracked files. Each hit needs an explanation:

| Look for | Why it matters |
|---|---|
| Edited, deleted, renamed or skipped tests | The bar moved |
| Loosened assertions, wider tolerances, regenerated snapshots | Still green, now checks less |
| Test runner, coverage or CI config changes | Tests may no longer be collected |
| Fewer tests run than at baseline | Easy to miss in a green summary |
| Literals or branches in product code that match test inputs | Special-casing |
| Custom equality, or state that counts calls | Satisfies an assertion without the behaviour |
| Code that detects a test environment | Behaviour differs in production |

Read-only tests block edits but not special-casing. To catch that, run held-out inputs: choose new values from the same spec rule and compare. Keep the values out of the brief.

A model judge reading the report and diff helps, but monitors caught only 42 to 65% of cheating on multi-file tasks in one benchmark. Do the search above as well.

## Prove a test can fail

Coverage cannot rank one agent's tests. In Meta's work, 49% of the tests that caught a seeded fault added no coverage. Accept a new test when it:

1. passes repeatedly;
2. fails on the known-bad version, or on a relevant seeded fault;
3. ideally catches a fault that no existing test catches.

To seed a fault by hand, work in a scratch copy: flip a comparison, drop a guard, return early or swap an argument in the changed lines. Run the test, see it fail, then discard the copy.

If the project already has a mutation tool, run it on the changed files only. Remove mutants that are identical to the original or differ only in comments before anyone reads the survivors. Then kill each survivor or explain why it is equivalent. No mutation score is a validated pass mark.

For a risky diff, run the generated tests on both parent and diff. A test that passes on the parent and fails on the diff shows a behaviour change. Ask "was this change intended?" before calling it a bug.

## Property checks

Useful where the code has an inverse, an invariant or a documented rule over many inputs. Raw failures need triage: in one study only 9 of 30 sampled were real.

1. Take each property from a documented claim, a round trip, an invariant or a reference implementation, and cite it.
2. Limit generated inputs to documented preconditions. List what was excluded.
3. Check the property is not trivially true: it should fail on a seeded fault.
4. On failure, shrink it, reproduce it in a standalone script, then ask whether the program ever promised this.
5. Report only failures with a reproducer and a cited promise. List the rest as rejected, with reasons.

## Sources

- Generated tests that lock in faults: https://arxiv.org/html/2610.11835v1
- Coverage and mutation as quality signals: https://arxiv.org/html/2607.22880v1
- ImpossibleBench, tampering tactics and mitigations: https://arxiv.org/html/2510.20270v1
- Truthgate, deterrence and disclosure: https://arxiv.org/html/2611.23335v1
- Mutation-guided tests at Meta: https://arxiv.org/html/2501.12862v1
- Parent-versus-diff tests at Meta: https://arxiv.org/html/2601.22832v1
- Mock frequency in agent commits: https://arxiv.org/abs/2602.00409
- Agentic property testing: https://arxiv.org/html/2510.09907v1 and https://arxiv.org/html/2610.34487v2

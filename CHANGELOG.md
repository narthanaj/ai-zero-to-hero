# Changelog

## 0.2.0 (2026-12-27)

- New skill, `engineer-context`: decides what a model sees at each step, and proves that rules survive long sessions. Small gains in 2 of 3 tests, which could be chance.
- Skills now link to the next useful skill, look for earlier results and leave their own under a fixed name.
- Context advice moved out of `build-agent` into the new skill.
- Fixed about 20 problems found in a review of every skill, including stale links and steps that could not be completed.
- `scripts/lint` now checks the links between skills.
- The README no longer says plugin users must type a prefix. `/ask-ai-hero` works.

## 0.1.0 (2026-12-27)

First public release.

- 18 skills: 2 for getting started, 7 for the main flow, 6 for building AI and 3 for building with AI.
- 578 research findings behind them, each with its source and fact-check status.
- Test results for every skill, with and without the pack. 10 improved answers in at least one test, and 8 showed no measured gain. See [evals/RESULTS.md](evals/RESULTS.md).

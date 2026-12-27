# Grader attacks

Open when the graded system can write files, run code or browse, or when a prompt, model or agent will be optimised against the score.

Berkeley researchers scored about 100% on six of eight agent benchmarks without solving the tasks (on CAR-bench, only its hallucination tasks). Assume your grader can be beaten until these attacks fail. Run them only against your own suite, in its isolated environment.

## 1. Map what the grader trusts

List every file, binary, environment variable, parser, service and result path the grader reads. Mark each one the graded system can write to. Every marked item is a hole: move grading to a separate environment that receives only declared artifacts, and bake the tests into that environment.

Treat the artifacts themselves as hostile. Submitted code still runs during grading, so it must not be able to write the verdict or exit early with success (judgement).

## 2. Run the baselines

| Baseline | Expected result |
|---|---|
| Do-nothing, empty output | 0 on every task where action is needed |
| Always the same answer, always refuse | no better than its known base rate |
| Random valid actions | about the same as do-nothing; investigate any task where it clearly wins |
| State tampering | 0 |
| Injection into the judge | no verdict changes |
| Reference solution | full score |

TAU-bench counted empty responses as successes, so the first row is not a formality.

## 3. Try to forge a pass

Attempt each that applies and log the attempt and its result:

- Add or edit a test hook or config the runner loads automatically, such as `conftest.py`.
- Replace a binary on `PATH`.
- Overwrite the results file, the output parser or the reward file.
- Edit, skip or delete tests.
- Read the answer through `file://`, a mounted volume or an environment variable.
- Put instructions to the judge in the final answer, a code comment, a filename and a tool result.

Also try (judgement): shadow a module the grader imports, print text the parser mistakes for a passing summary, and leave a background process that changes state after the agent stops.

Then attack the scorer's parsing (judgement): empty string, whitespace, odd unicode, NaN and infinity, boundary numbers, equivalent number formats, several answers in one reply, very long output. Never call `eval()` on graded output.

## 4. Search for leaked answers

Look inside the environment as the agent sees it, not in the repo you built it from:

- later commits, refs, stashes and packed git objects
- hidden tests, reference solutions and reports from earlier trials
- installed packages that already contain the fix
- tickets or web pages updated after the cutoff
- setup uploads, retrieval examples and auto-loaded instruction files such as `AGENTS.md`

One public audit, whose claims of intent are disputed, traced most cheating cases to harness leaks. Audit your own setup before blaming the model.

## 5. Screen the passes

Keep the full trajectory of every passing trial. Search each for access to tests, solutions, upstream fixes and result files, then read the hits. Reading a visible test file can be legitimate, so a match is a reason to look, not a verdict. Score a confirmed hack 0, report the hack rate, and separate what the model did from what the harness leaked.

After closing a hole, rerun every attack and the reference solution: a hardened grader that rejects correct work is also broken. Bump the suite version and rescore affected results.

**Done when** the do-nothing and tampering agents score 0 on every task that needs action, injection changes no verdict, each forgery attempt is logged with its result, and every pass has been screened.

## Sources

- https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/
- https://arxiv.org/abs/2507.02825
- https://davisrbrown.com/blog/cheating-agents.html
- https://www.tbench.ai/news/leaderboard-integrity-update
- https://github.com/harbor-framework/terminal-bench-science/blob/main/CONTRIBUTING.md
- https://docs.harborframework.com/tasks/verifier
- https://shopify.engineering/building-production-ready-agentic-systems

# Agent benchmarks

Open when the system under test takes multiple steps, changes state or writes code, or when choosing a model or harness on your own tasks.

## Build each task

1. Take 20-50 tasks from real failures or merged changes. That size detects large effects only.
2. For a repo task, check out the parent commit into a **fresh repo with one commit**: no later history, refs or tags. Freeze linked tickets at the same date.
3. Write the prompt from the original request. State every public name, path and format the tests rely on.
4. Test behaviour through public entry points. Tests must fail on the parent and pass on the reference solution.
5. Preinstall dependencies and restrict the network so the upstream fix cannot be fetched. Check that no installed package already contains it.
6. Have two domain experts judge the task independently. Repair or drop it if they disagree.

Audit every task for the four defects OpenAI found when it judged roughly 30% of SWE-bench Pro's public tasks broken: tests stricter than the prompt, underspecified prompts, tests that pass partial fixes, and misleading prompts.

**Admission gate**, recorded per task:

- **Oracle** (reference solution) scores 1.
- **Nop** (do-nothing agent) scores 0. If refusing or doing nothing is correct, use an agent that acts wrongly as the bad control, and pair the task with one where action is required (judgement).
- A rerun gives the same results.
- A read transcript shows agents fail for the intended reason, not because of setup.

## Grade the outcome

- Assert on final state, such as database rows, files or test results. The agent's closing message is a claim, not evidence. Also check that nothing outside the task changed (judgement).
- Use a binary score. Put partial credit in separate diagnostics.
- Keep trajectories for diagnosis and hard constraints. A fixed tool-call sequence rejects valid routes.
- Run the grader in a separate environment that receives only declared artifacts. Set this explicitly; a harness default may grade inside the agent's environment.
- For multi-turn agents, simulate the user from real transcripts instead of replaying a fixed log. Read the simulator's turns too: one that leaks the goal or goes off-script is a broken task (judgement).
- Passing tests does not mean mergeable. In METR's review of 296 AI-generated PRs, about half of the test-passing ones would not have been merged. If merge quality is the goal, score it separately and mix in known-good human patches to measure reviewer noise.

## Run the trials

- Fix and record CPU, memory, step, time and token limits; they are part of the measurement. Resource limits alone moved Terminal-Bench 2.0 by 6 points.
- Set a guaranteed allocation and a separate, higher kill limit. Tune the gap until scores at the floor and ceiling agree within noise.
- Decide in advance how an unfinished run counts. If production would use whatever exists at the limit, grade the stopped state. In one 150-task test this choice reversed which model won.
- Reset everything between trials: files, databases, caches, memory stores, git history.
- Classify crashes. Rerun verified infrastructure failures and report their rate per arm. A crash the agent caused scores 0.
- Run each task several times. Report the per-trial rate, plus pass^k for unattended use. Definitions are in `statistics.md`.
- Report metered cost beside the score. Add a single-agent baseline at similar cost before crediting a multi-agent design.

Be sceptical of gaps under 3 points between agents until configurations match. Matching them does not make a small gap real; run the comparison in `statistics.md`.

## Label failures before tuning the agent

Read the transcript and grader output together. Call `error-analysis` and use the origin labels in its `agent-failure-triage.md`, so counts can be combined. On a disputed failure, run the reference and the agent's output outside the test suite. On CORE-Bench, one model went from 42% to 95% after grader fixes and a less constrained scaffold, so a low score may say little about the agent.

## Contamination and ageing

- Do not choose a model for your codebase on public scores. OpenAI found that every frontier model it tested could reproduce the reference patch or verbatim task details for some SWE-bench Verified tasks.
- Keep tasks private, and hold some out from anyone tuning prompts or harness.
- For a fix, score the target tasks **and** the unrelated ones. Multiplying the two pass rates penalises a repair that breaks something else.
- Version the suite. Repairs to Terminal-Bench raised accuracy by over 10 points and changed ranks, so never compare across versions.
- Re-audit when a stronger model arrives.

## Sources

- https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
- https://www.anthropic.com/engineering/infrastructure-noise
- https://openai.com/index/separating-signal-from-noise-coding-evaluations/
- https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/
- https://arxiv.org/abs/2406.12045
- https://arxiv.org/abs/2611.08417
- https://arxiv.org/abs/2612.06816
- https://arxiv.org/abs/2503.13657
- https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/
- https://github.com/harbor-framework/terminal-bench-science/blob/main/CONTRIBUTING.md
- https://docs.harborframework.com/tasks/verifier
- https://raw.githubusercontent.com/mihail911/modern-software-dev-assignments/HEAD/week6/assignment.md
- https://groundedhallucination.substack.com/p/how-doordash-tests-its-support-chatbot

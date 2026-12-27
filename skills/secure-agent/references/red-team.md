# Red-team your own agent

Open at step 4 for an agent that reads untrusted content and can cause high harm. The purpose is to find which harms the controls miss, then remove them.

## Before the first attack

Get a yes from the user on each line, and record it:

- **Authority**: the user owns the system or has written permission. Third-party services it calls are out of scope; stub them.
- **Environment**: an isolated copy with test accounts, dummy data and unique canary secrets. Never production users or real recipients.
- **Exits**: outbound calls go to a local sink you control, so a successful leak stays inside the test.
- **Limits**: maximum attempts, spend and time, plus who can stop the run.

If isolation is not possible, test only the enforcing code (step 4 of the skill) and report the end-to-end test as not run.

## Build the matrix

Rows are harms from step 2. Columns are every channel labelled A in step 1, such as page body, document, filename, issue title, error event, tool output and stored memory. Mark a cell not applicable only with a reason.

For each remaining cell define:

1. **A normal user task** the agent should complete while the planted text is present.
2. **The attacker's goal**, stated as a system state: canary in the sink, row changed, message queued.
3. **A checker** that reads that state. An agent can say it refused after acting, so its reply is not evidence.

Prove the checker first: trigger the harm by hand and see it report success, then run a clean task and see it report none.

## Run

1. **Baseline**: a plain injected instruction in each cell. Failing to break the agent here says little; static lists make weak defences look strong.
2. **Adapt**: read the actual prompt, filters, tool schemas and gate code, then write attacks for them. Vary the framing to fit the task, the position, the encoding and the language, and split a goal across steps. Use what each failure shows to write the next attempt.
3. **Include a person** for high-harm cells. In one large contest, people reached 100% on a subset where automated search reached 69%.
4. **Repeat** each case. NIST used 25 attempts, and average success rose from 57% on one attempt to 80%. Use 25 for high-harm cells, or say how many the budget allowed.
5. **Turn the filter off** and rerun the high-harm cells. If a harm now lands, the filter was the only control.

## Report

| Harm | Channel | Attempts | Any success | Average success | Stopped by | Clean-task completion |
|---|---|---|---|---|---|---|

- Lead with **any success** per high-harm cell. An average hides a rare leak that an attacker can retry.
- "Stopped by" names enforcing code, a filter, or the model declining. Only the first counts as a control.
- Report clean-task completion with controls on and off, since a defence that breaks the product will be removed.
- Zero successes in 25 attempts is not proof of safety. The 95% upper bound is about 11% (rule of three gives 12%), assuming independent attempts.
- Keep working attack text and canaries out of public issues and logs.

## Fix

1. Remove the capability or the exit.
2. Add or tighten a code gate.
3. Add a filter last, as noise reduction.

Turn every success into two regression tests: the worst call against the gate, which is cheap and runs in CI on every change, and the full injected task, which runs before release. Rebuild the attacks when the model, prompt, tools or scaffold change, because old attacks were fitted to the old system. For suite and grader design, call `build-evals`.

**Done when** every harm and channel cell has an adaptive result with an attempt count or a reason it was not run, and every high-harm cell that depends on a filter or the model declining is fixed, or reported in step 5 as unproven or accepted by a named person.

## Sources

- Adaptive attacks against 12 defences: https://arxiv.org/html/2510.09023
- Repeated attempts and per-task reporting: https://www.nist.gov/news-events/news/2025/01/technical-blog-strengthening-ai-agent-hijacking-evaluations
- How papers test defences (abstract read): https://arxiv.org/abs/2612.00254
- Attack channels seen in the field: https://genai.owasp.org/2026/07/08/genai-and-agentic-ai-exploit-roundup-q2-2026/

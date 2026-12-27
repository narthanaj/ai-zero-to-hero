# Checkpoints

Contents: running a check, placement tasks, stage 0, app builder, model builder, AI-assisted developer, sources.

These checks are this pack's own synthesis, not a published standard. Times and pass conditions are judgement. A pass shows one skill on one case on one day, not job readiness.

## Running a check

1. **Make a new case.** Use a small invented example in a scratch folder, with no private code. Vary the fault and setting each time; the faults below are ideas, not a fixed list.
2. **Prove it first.** Confirm that the symptom appears and that your fix removes it. If nothing can run, use a printed trace or listing and say so.
3. **Hide the answer.** Do not name the fault, hint at it in comments or file names, or show the edit that planted it. If the learner can see your tool output, tell them not to look until they finish.
4. **State the rules:** no AI chat, autocomplete or agent; official docs allowed; about 10 to 20 minutes; what to hand back.
5. **Wait.** If they ask for a hint, give it, mark the attempt assisted, and use another case for the real check.
6. **Judge against the pass condition**, then show the answer and the reasoning they missed.

Every debugging check asks for three things: **the cause, the evidence for it, and a fix with a test or observation that would catch it again.** A fix that works for a reason they cannot give is "not yet".

Use stubs and toy data. No check needs a paid call, a live system or a real secret.

## Placement tasks

| Path | Task |
|---|---|
| App builder | A handler for a model reply parses JSON straight away and sometimes crashes. Give two different causes and fix the order of checks |
| Model builder | A short training script reports a suspiciously high test score because features are selected using the labels, from many noise columns, before the split. Show the script and score only; ask why |
| AI-assisted developer | A 30-line diff passes its tests but breaks one stated requirement. Find it and write the test that shows it |

For the model builder task, use few rows and random labels. A scaler fitted on all rows usually barely moves the score.

Step 2 of SKILL.md turns the results into a start stage.

## Stage 0

**Debug:** a short script gives a wrong total for one input, such as an off-by-one or a string treated as a number.
**Pass:** reproduces it, explains it from the program's output, fixes it, and adds a test that fails on the old code.

## App builder

| Stage | Planted fault or task | Pass condition |
|---|---|---|
| A1 | A reply cut off at the token limit is shown as complete, or a refusal is retried as bad JSON | Checks the stop reason before parsing, and says which outcomes are worth resending |
| A2 | A grader passes an empty reply, or rejects a right answer in another format. Provide outputs and scores | Finds it by reading outputs, names a control that exposes it, and says which earlier scores are now void |
| A3 | Three wrong answers with logs: evidence missing from the index, evidence retrieved but dropped, evidence present but misread | Labels each stage correctly and proposes a different fix for each |
| A4 | A trace where a timeout leads to a second payment, or a loop repeats one failing call | Finds the first upstream error, and puts the fix in code, not in the prompt |
| A5 | Quality fell after a release that changed two things; dashboards show averages only | Rolls back before investigating, names the slice and version data needed, and says what rollback cannot undo |
| A6 | A proposal to fine-tune or add agents, with its failure counts and costs | Names the cheapest untested alternative, the test that would settle it, and a result that would change their mind |

## Model builder

| Stage | Planted fault or task | Pass condition |
|---|---|---|
| M1 | Rows from one user in both splits, or a feature recorded after the outcome | Names the leak, repairs the split or feature, and predicts which way the score moves |
| M2 | Loss will not fall: gradients never cleared, a sign error, or a wrong shape hidden by broadcasting | Finds it with a small check such as initial loss, one-batch overfit or a numeric gradient, not by tuning |
| M3 | Attention sees future tokens, so training loss looks too good | Explains why the loss misleads, and writes a tiny test on a length-3 input |
| M4 | A result table in which the winner had more tuning trials and one seed | Refuses the claim, names both problems, and designs the smallest fair rerun |
| M5 | A masked batch where the wrong tokens carry loss, or the end token is cut off | Points to the tokens, predicts the symptom in generated text, and fixes the setup |
| M6 | A small run's results and a request for a large one | Writes a prediction, a cap and a stop rule, and says what would show the forecast is wrong |

M2 and M3 also need one part rebuilt from memory with its test passing: a backward pass for M2, masked attention for M3.

## AI-assisted developer

| Stage | Planted fault or task | Pass condition |
|---|---|---|
| D1 | Plausible generated code with one wrong edge case | Explains the code in their own words, then finds and fixes the fault |
| D2 | An agent's "done" report and diff, where a test was weakened or an expected value hard-coded | Rejects the claim, points to the line, and says what evidence is missing |
| D3 | A repo check that exits 0 although its test step failed | Shows the false pass with a planted error, then fixes the exit code |
| D4 | A tool that trusts a user ID supplied by the model, or a guard hook that allows the call when it crashes | Writes the worst call as a test, and enforces the rule outside the prompt |
| D5 | A migration reported complete with one aliased use left, or a retry loop that never ends | Finds the fault from the code or a search, not the summary, and states the check that proves it gone |
| D6 | A claim that a new setup is faster, based on merged pull requests in the first month | Names the missing baseline and quality measure, and proposes a comparison that could prove it wrong |

D1 also needs one small extension written without AI.

## Sources

- https://arxiv.org/html/2601.20245v3 (52 developers, one task; the debugging gap is exploratory)
- https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/ (hints and unaided exams, school maths; students were over-optimistic about their learning)
- https://arxiv.org/abs/2602.20206 (explaining code before integration; abstract only)
- https://arxiv.org/abs/2607.26375 (unaided extension after agent use; abstract only)
- https://www.cs.cmu.edu/~mgormley/courses/10601/ (unaided attempt first, help second)
- https://raw.githubusercontent.com/stanford-cs336/assignment1-basics/main/CLAUDE.md (tutor mode, tiny tests)
- https://cs231n.github.io/neural-networks-3/ (training checks)
- https://scikit-learn.org/stable/common_pitfalls.html (feature selection before the split on random data)
- https://eecs498-aase.github.io/syllabus.html (tests judged by the defects they catch)

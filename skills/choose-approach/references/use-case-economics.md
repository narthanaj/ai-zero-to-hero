# Use-case economics

Open this when it is unclear that AI is worth building, when errors are costly, or when output replaces a person's judgement. It ends in one of four verdicts: go, go with human review, use rules, or stop. Do sections 1, 2 and 5 before any run; sections 3 and 4 need a scored candidate.

## 1. Price today's method

Record volume, time per task, cost per task and error rate for the current process, measured on the same tasks the AI will face. If nobody does the task today, say so: the value is new demand, which needs a cheap demand test before a model comparison.

Prefer rules or plain code when the logic can be stated, when a decision must be fully explainable, or when speed and low cost dominate. Consider a hybrid: rules settle the clear cases and the model takes the rest. Then score the model on that harder remainder, not on the full mix.

## 2. Price the errors

One row per error type:

| Error | Cost each | Who notices, and when | Reversible? | Control |
|---|---|---|---|---|

- Price false positives and false negatives separately. Accuracy hides the one that matters.
- An error nobody notices repeats. Add a way to detect it, or count it at full volume.
- For an irreversible action, the model proposes and a person or fixed rule commits.
- Ignore a model's stated confidence unless you tuned a cutoff on labelled data. Ramp reports raw scores of 70-80% almost regardless of the case.

## 3. Compute full cost per verified success

```
(model + tools + retries + review + escalation + error cost) / verified successes
```

This is wider than the run cost per successful task (calls, retries, tools) used in release and operation, so never compare the two. Apply the same formula to today's method, including its review and error costs, and compare the two. Where estimates go wrong:

- **Review time.** If checking takes nearly as long as doing, there is no saving. Time a reviewer on real outputs.
- **Failed and abandoned runs.** They count in the numerator only.
- **Agent token use.** Anthropic reports about 4x chat tokens for a single agent and 15x for multiple agents. Price from your own traces.
- **Self-hosting.** Bill all reserved GPU hours, operations and quality rework, and compare with the cached and discounted API price. A hard constraint, such as data location or custom weights, can settle it without the arithmetic.
- **Fixed cost.** Include evals, monitoring and re-testing at each model change, spread over real volume.

Show the result at expected and pessimistic volume. State which single input flips the verdict.

## 4. Test whether a human in the loop helps

A meta-analysis of over 100 experiments found human-AI combinations did worse on average than the better of the two alone, with losses in decision tasks and greater gains in content creation. Combining helped when the person alone was stronger than the AI alone. Much of that work predates current models, so test it here:

- For decision tasks, run three arms on the same sample: person alone, AI alone, both together. Keep a reviewer for quality only if the combined arm wins; otherwise state the legal or accountability reason.
- Plant known errors and measure how many reviewers catch. An approval click is not evidence of oversight.
- If AI alone wins but the stakes need a person, send that person the uncertain or high-cost cases.

For low-stakes drafting, skip the three arms and track how much of the output people keep.

## 5. Set thresholds before results

| Metric | Launch at | Roll back at | Stop the project at | Owner | Action |
|---|---|---|---|---|---|

The **kill criterion** needs a number and a date, for example: "stop if full cost per verified success is still above the manual cost after two weeks of iteration". Early gains mislead: LinkedIn reached about 80% of its target experience in one month, then spent four more trying to pass 95%. Ask whether the feature is useful at the quality you have now.

**Done when** the decision states the verdict and the dated kill criterion, and its attachment shows today's cost, the priced error table, full cost per verified success at two volumes, and thresholds with owners. If you stop before a candidate exists, or the decision is provisional, mark the AI cost "not measured".

## Sources

The cost formula and hybrid advice are this pack's synthesis (judgement).

- https://pair.withgoogle.com/chapter/user-needs/
- https://arxiv.org/abs/2405.06087 (human-AI combinations)
- https://www.anthropic.com/engineering/multi-agent-research-system (token multiples, vendor data)
- https://arxiv.org/html/2607.13080 (self-hosting cost, one-developer case study)
- https://builders.ramp.com/post/how-to-build-agents-users-can-trust
- https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product (2024)

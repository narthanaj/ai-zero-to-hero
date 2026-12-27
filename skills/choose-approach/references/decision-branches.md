# Decision branches

Open the section you are about to move into. Each gives the evidence that justifies the move, cheaper options to exhaust first, and what sends you back. The order is not fixed: labelled failures choose the branch.

- [Classical model](#classical-model)
- [Better prompt or model](#better-prompt-or-model)
- [Retrieval](#retrieval)
- [Workflow](#workflow)
- [Single agent](#single-agent)
- [Multiple agents](#multiple-agents)
- [Fine-tuning](#fine-tuning)

## Classical model

**Choose when** the target is a number, class or rank predicted from columns, events or a time series, and labels exist or will arrive.

- Always include a trivial baseline: a constant, the current heuristic, or naive and seasonal naive for forecasts. In one study of weekly produce sales, 6 of 16 other methods failed to beat naive.
- Keep raw columns. Turning rows into text embeddings lost to boosted trees on the raw table in one benchmark. For free-text columns, append embeddings and keep them only if they beat an ablation.
- Pretrained tabular models can lead on small and medium independent rows. Trees stay the default for CPU serving and large data. Check the licence in [current facts](current-facts.md).

For high-volume text labels, an LLM can be the first baseline and a small trained classifier the later cost reduction (judgement).

**Go back if** it cannot beat the heuristic on held-out data split the way it will be used.

## Better prompt or model

**Stay here when** failures shrink with clearer instructions, examples, structured output, or a split into two calls.

- Test one stronger model before adding architecture. If it passes, weigh its price against building and maintaining the alternative.
- If the right information was in the input and the answer was still wrong, rerun with only the relevant passage. If that fixes it, the input is too long: go to [retrieval](#retrieval). If it is still wrong, fix the prompt or model.

**Move on when** a fair revision leaves the same failure label dominant.

## Retrieval

**Evidence needed**, either one:

- Failures that disappear when the input holds only the correct passage, pasted in by hand, whether the fact was missing or buried in a long input. If answers stay wrong, return to the prompt.
- A full-context prompt that is accurate but still over the cost or latency target with caching on.

Retrieval does not mean a vector index. Choose by corpus:

| Corpus and queries | Start with |
|---|---|
| Fits in context, stable, shared by all users | Whole corpus in a cached prompt |
| Exact identifiers, or files edited during the task | Text search and direct reads |
| Counts, joins, attribute filters | Database query |
| Large, stable, paraphrased queries | Index, with lexical search kept available |
| Multi-hop or whole-corpus synthesis dominates labelled failures | Test a graph against plain retrieval with reranking |

- Anthropic's guide for skipping retrieval is under about 200,000 tokens. Reliability can fall as input grows, so measure the full-context version on your tasks rather than trusting the limit.
- Per-user permissions rule out one shared prompt. Record the permission model and the acceptable revocation delay now, since both shape the design.
- Text search versus embeddings is contested: results flip by domain and harness. Test both on your queries.

**Would change it:** corpus size, change rate, query type or permission model.

## Workflow

**Evidence needed:** one call fails because it is doing several jobs, and you can write the steps down.

- Code owns order, branching, retries and side effects. The model gets bounded steps with typed outputs.
- Add a deterministic check between steps so an early error stops there.

**Move on when** the branches you would have to write keep multiplying because the path depends on what is found.

## Single agent

**Evidence needed:** the path cannot be fixed in advance, each step has a real check (test, query result, tool error), the value covers higher and variable cost, and errors can be contained.

- Without a check the agent can use, errors compound. Build the check first or stay with a workflow.
- Try an agent step inside a workflow before an agent that owns the whole task.
- Compare with the workflow on the same tasks over repeated runs, and report worst-case cost as well as the average.

**Go back if** traces show nearly the same path each time. Write that path in code.

## Multiple agents

**Evidence needed:** one agent fails and the work splits into independent parts, the reading exceeds one context window, or a reviewer needs clean context.

| Signal | Reading |
|---|---|
| Each step depends on the last | One agent. A 260-configuration study found down to -70% on sequential planning |
| Independent parts, breadth-first reading | Worth testing. The same study found up to +80.8% on decomposable finance work |
| One agent already above about 45% success | Adding agents tended to hurt. One study, a heuristic only |
| Many tools (about 16) | Coordination cost grows. Reduce tools first |

- Required baseline: one agent sampled several times at the same total tokens. In an audit of nine studies, about 43% of the contrasts where multiple agents beat a single greedy pass were zero or negative against a sampled baseline.
- Keep one writer. Others read, review or advise.
- Vendor gains, such as Anthropic's 90.2% on internal research tasks, were not reported as budget-matched.

**Go back if** the gain disappears at equal tokens.

## Fine-tuning

**Evidence needed**, all of it:

1. A frozen test set, with the best prompted model's score on it.
2. Recurring failures of format, style or skill, or a cost and latency gap at acceptable quality. Missing facts go to retrieval.
3. Labelled data like production traffic, or a trustworthy automatic checker.
4. A training route that accepts new jobs and a serving route for the result, both checked today. Prefer exportable weights.
5. A target, regression limits and a budget written before training.

| Gap | Method to consider |
|---|---|
| Consistent format or style | Few-shot examples first, then supervised tuning |
| Preference between acceptable outputs | Preference tuning |
| Checkable skill the model sometimes gets right | Reinforcement learning |
| Cost or latency | Distillation into a smaller model |

- Google suggests hundreds to thousands of examples for supervised or preference tuning. Use that to budget data work; it guarantees nothing.
- Budget for upkeep: retraining when the base model retires, and re-comparing with each new prompted model.

**Go back if** a newer prompted model meets the target, or the data cannot be obtained.

## Sources

- https://www.anthropic.com/engineering/building-effective-agents
- https://arxiv.org/html/2512.08296v3 (260 configurations)
- https://arxiv.org/abs/2604.02460 and https://arxiv.org/abs/2611.17610 (equal-budget comparisons)
- https://www.anthropic.com/engineering/multi-agent-research-system
- https://www.anthropic.com/news/contextual-retrieval and https://www.trychroma.com/research/context-rot
- https://arxiv.org/html/2605.15184 (conversational memory) and https://arxiv.org/html/2608.01507 (repository QA): text search versus embeddings
- https://arxiv.org/html/2506.06331v2 (graph retrieval and judge bias)
- https://arxiv.org/abs/2312.05934 and https://arxiv.org/html/2405.05904v3 (tuning and facts)
- https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/tune-models
- https://arxiv.org/html/2604.21696v1 and https://arxiv.org/html/2612.08361 (tabular and forecasting)

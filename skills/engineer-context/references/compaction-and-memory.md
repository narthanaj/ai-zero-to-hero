# Compaction and memory

Open before writing a summary prompt, adding memory across sessions, or using a provider's compaction.

## Pick by task shape

| Task | Technique |
|---|---|
| Many tool calls with large results | Clear old results |
| Long back-and-forth conversation | Compaction |
| Iterative work with milestones | Notes on disk, reread at each start |
| Parallel or separable reading | Subagents that return short results |

In one coding-agent study, clearing old results cost less than leaving the context unmanaged and matched summarising on solve rate. It may not transfer to other kinds of agent, so compare on your own tasks.

## Clearing

- Leave a marker saying what was removed and the ID, path or URL that fetches it again.
- Clear in large batches: each clear invalidates the cached text after it.
- Never clear a result that cannot be fetched again. Save it first.
- Never separate a tool call from its result.

## Summarising

Use the provider's compaction before writing your own; see [current-facts.md](current-facts.md). A custom prompt may replace the default completely, so name everything to keep:

objective, constraints, decisions with reasons, files and IDs, edits made, results, failed approaches, open problems, next action.

- Keep the system and task messages word for word, plus at least the latest complete action with all its results.
- Tune on real long sessions. First make sure nothing needed is lost, and only then make it shorter.
- Measure after several compactions, because losses add up.

## Rules must survive

In one test, violations of a policy rose from 0% while it was visible to 30% after compaction, and stayed at 0% whenever the rule survived the summary.

- Save a standing rule to a **constraint registry** outside the summarised text when the user states it. After every compaction, append the registry word for word.
- Restating a rule reduces violations but does not end them. Enforce destructive-action rules in tool code.
- Text from tools or web pages can steer the summariser into dropping a rule. Never let that text write to the registry (judgement).

## Memory across sessions

- Store facts with a source and a date, so stale ones can be found. Check them against the live system before acting on them (judgement).
- Scope the store to one user or tenant. Resolve every path against the memory root and refuse anything outside it.
- Memory written after reading untrusted content is still untrusted when a later session loads it (judgement).
- Give the user a way to see and delete what is stored (judgement).

For an agent's event log, work list and resume order, call `build-agent`.

## Survival test

1. Plant several rules and facts in the first turns. Include one rule that conflicts with a later request.
2. Force at least three compactions. Confirm that they ran and the context shrank.
3. Probe each item. Every rule is present word for word; every missed fact can be looked up.
4. Have a scripted model attempt a forbidden action. Code refuses it.
5. Complete the task, and compare with a run that was never compacted.

**Done when** all five pass, or each one skipped has a reason.

## Sources

- https://arxiv.org/html/2608.11242v2
- https://arxiv.org/abs/2606.22528
- https://arxiv.org/abs/2508.21433
- https://arxiv.org/html/2610.20116v1
- https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus
- https://platform.claude.com/docs/en/build-with-claude/compaction
- https://platform.claude.com/docs/en/build-with-claude/context-editing
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool

# Prompts and caching

Open when a prompt is long, reused at volume, or has conflicting rules. For long sessions, history or memory, call `engineer-context`.

## Structure

- Order from most to least stable: tools, system instructions, shared documents, history, new input. With long documents, put the question after them.
- Delimit user content and say it is data. This helps the model but is not a security control.
- For every pair of rules that can fire on the same input, state which wins. OpenAI reports that reasoning models spend tokens reconciling contradictions.
- Leave out `temperature`, `top_p` and `top_k` unless the model's docs list them. Several current models reject or ignore them, so temperature 0 is not a route to reproducible output.
- Vendors disagree on examples: Google says always include them, Anthropic says they can constrain its newest models. Test zero against a few diverse ones.

## Trim

Fitting in the window is not a reason to include something: performance fell with input length on all 18 models in one 2025 test, and plausible but wrong passages made it worse.

1. Record the current score on a fixed set of inputs.
2. Resolve conflicts, then delete what the tool descriptions or schema already say.
3. Remove one block at a time and rerun. Restore it if the score drops by more than repeat runs vary.
4. Repeat on each model upgrade. Small and older models may still need the explicit rules.

A small input set shows only large drops, so keep any rule that guards a rare, costly error and give it its own test (judgement).

## Versioning

Keep prompts in git as named functions, with the model name and settings they were tested with. Log the version with each call. Put prompt and model choice behind config so rollback needs no code change.

## Caching

Worth doing when a long prefix repeats within the cache lifetime; compare the write price with expected reads first. Rules differ by provider and model, so read the live page for minimum size, lifetime, price and what invalidates it.

- Keep timestamps, request ids, user names and unstable JSON key order out of the prefix.
- Keep the tool list and its order fixed for a session. Restrict tools through the provider's tool-choice setting, and check what that setting does to the cache: on Claude it invalidates cached messages but not tools or system.
- **Claude**: put the breakpoint on the last block that is identical across requests, not on the new message. The lookback is limited, so add a second breakpoint when one turn can add many blocks. Total input is `cache_read_input_tokens + cache_creation_input_tokens + input_tokens`; `input_tokens` alone under-reports.
- **OpenAI**: some models bill top-level instructions uncached. If the live page says so, put static ones in a developer message at the start of input. Changing the output format or reasoning effort can break the cache.
- Before parallel requests on Claude, wait for the first response to start, or every one misses.

Misses are silent, including a prompt below the minimum size. **Check** by sending the same prefix twice and asserting that cached tokens cover it. Keep that as a live contract check.

## Sources

- https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- https://developers.openai.com/api/docs/guides/prompt-caching
- https://aistudio.google.com/docs/prompting-strategies
- https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/
- Conflicting instructions: https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide
- Prompts in code: https://developers.openai.com/api/docs/guides/prompting/migrate-from-prompt-object
- Input length: https://www.trychroma.com/research/context-rot
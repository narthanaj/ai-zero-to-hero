# Structured output

Open when a schema is rejected, is large or nested, must work on two providers, or returns valid but wrong data.

## Pick the mechanism

| Need | Use |
|---|---|
| Final answer as data | Native JSON schema output |
| Model triggers an action | Strict tool; run it only when the stop reason says tool use |
| Model has no native support | Prompt, parse, validate, one repair attempt |
| Small or self-hosted model on a reasoning-heavy task | Test "answer freely, then format in a second call" against one call |

Whether format constraints lower quality is contested, and most evidence is from small models. On a reasoning-heavy task, compare both on your own inputs with matched prompts. For extraction and classification, start with one constrained call.

## Provider differences

One schema is not portable. Check the live schema page, then run an acceptance test per provider.

| | Rejected | Accepted but not enforced |
|---|---|---|
| Anthropic | `oneOf`, `not`, numeric bounds, most array bounds, recursion through `$defs` | `minLength`, `maxLength`; a root self-reference |
| OpenAI strict | Non-object root, top-level `anyOf`, any key missing from `required`, `allOf`, `not`, `if/then/else` | Check the page; fine-tuned models support fewer bounds |
| Gemini | Check the page | `minLength`, `maxLength`, `uniqueItems`, `contains`, `allOf` |

Portable replacements:

- Map (`z.record`, `dict`): use an array of `{key, value}`. Anthropic's Python and TypeScript helpers turn a map into an object that can only be `{}`.
- Tree: use a flat array with parent ids.
- Top-level union: use an object with one property holding the union.
- Bounds and lengths: put them in the field description and check them in code.

Use the SDK's own schema helper where one exists, and still validate the parsed value with the original schema.

## Fields that produce wrong values

- **Verdict before evidence** can cost accuracy, mostly in smaller models. Put a short rationale first. On Claude, ask for a brief explanation: a field asking for step-by-step reasoning can trigger a refusal.
- **An array stops after one item** on Claude when each item ends in long free text. Keep that field required and add a short required field after it.
- **Wide schemas and long lists**: split into sections or row batches and merge in code. Check row counts, because a shortened table is still valid JSON.
- **Enums**: include an "other" or "unknown" value where the input may fit none (judgement).

In one small-model test, a hard schema kept every output valid while many values were wrong. A 100% parse rate is never a quality gate.

## Reading the reply

1. Check the stop reason.
2. On Claude, take the last text block, not the first: server tools can put text before the answer. Some parse helpers read the first, or raise an error that hides the stop reason. Calling the plain create method and checking yourself avoids both.
3. Parse, validate, apply business rules.

For Claude's `schema_enforcement_failed`: discard the reply, run none of its tool calls and keep it out of history. Resend once from your own code, after checking that any server tools are safe to run again. If it fails again, look for a conflict between prompt and schema, then log it or send it to a person. Bedrock reports it as an error instead.

Use streamed partial objects for display only. Trigger side effects from the final validated object.

## Keep schemas static

Anthropic compiles again after any schema change, even to a description, and can return a compile rate-limit 429, so avoid per-request variants. It also caches schemas apart from the prompt: keep personal data out of property names, enums and patterns.

## Sources

- https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting
- https://platform.claude.com/docs/en/build-with-claude/structured-outputs/schema-rules
- https://developers.openai.com/api/docs/guides/structured-outputs
- https://aistudio.google.com/docs/structured-output
- Format effects, small models: https://arxiv.org/html/2604.03616v1
- Field order: https://arxiv.org/abs/2610.12056v1
- Valid but wrong: https://arxiv.org/html/2605.26128v1
- Wide schemas: https://arxiv.org/html/2602.12247v2

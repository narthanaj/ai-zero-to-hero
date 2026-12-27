# Current facts

Open the source live before a decision depends on a row. A documented route is not proof that your account, region or model can use it: confirm with the smallest job the user approves.

## Hosted routes

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| OpenAI self-serve fine-tuning | Closed 2026-12-15; job endpoints return HTTP 410. Do not write code against it | https://developers.openai.com/api/docs/deprecations | 2026-12-27 | 2027-01-31 |
| Existing OpenAI tuned models | Serve only until their base model shuts down. Bases gpt-4o, gpt-4o-mini, gpt-4.1 and gpt-4.1-mini are listed for 2027-01-14. Plan the move now | https://developers.openai.com/api/docs/deprecations | 2026-12-27 | 2027-01-07 |
| OpenAI Evals API and graders | Listed shutdowns: Evals 2026-11-30, standalone fine-tuning graders 2026-12-15 | https://developers.openai.com/api/docs/deprecations | 2026-12-27 | 2027-01-31 |
| Fireworks managed SFT and DPO | No new jobs; replaced by its Training API. The pages do not state the status of managed RFT | https://docs.fireworks.ai/fine-tuning/migrate-from-managed-training.md | 2026-12-27 | 2027-01-31 |
| Together managed tuning | SFT and DPO, LoRA by default, full on some models. GRPO is in a separate post-training product | https://docs.together.ai/docs/fine-tuning-overview | 2026-12-27 | 2027-02-28 |
| Together weight export | Downloadable. Many LoRA jobs have no merged model, so request the adapter and merge it yourself | https://docs.together.ai/docs/fine-tuning/deployment.md | 2026-12-27 | 2027-02-28 |
| Tinker | LoRA only as documented; SFT, DPO, RL and distillation from your own loop; PEFT adapter export. Check its model deprecations page | https://tinker-docs.thinkingmachines.ai/ | 2026-12-27 | 2027-02-28 |
| Gemini tuning on Google Cloud | SFT on listed 2.5 to 3.8 models; RL on 3.5 Flash and 3.1 Flash-Lite; preference on 2.5 Flash and 2.5 Flash-Lite. The page does not mention weight export | https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/tune-models | 2026-12-27 | 2027-02-28 |
| Amazon Bedrock RFT | Nova 2 Lite, gpt-oss-20B, Qwen3 32B, each in one listed region | https://docs.aws.amazon.com/bedrock/latest/userguide/reinforcement-fine-tuning.html | 2026-12-27 | 2027-02-28 |

Not checked: tuning Claude models on any platform, and current prices. Look both up live.

## TRL defaults

From the `main` docs. Your installed version may differ, so print the config object.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| SFT length | `max_length=1024`, `truncation_mode="keep_start"`: the end of a long example is lost | https://huggingface.co/docs/trl/main/en/sft_trainer | 2026-12-27 | 2027-03-31 |
| SFT loss mask | `assistant_only_loss=False`: `messages` data trains on every turn. Prompt-completion data trains on the completion only | https://huggingface.co/docs/trl/main/en/sft_trainer | 2026-12-27 | 2027-03-31 |
| Assistant-only loss | Needs `{% generation %}` markers in the template. TRL patches known families only; check others | https://huggingface.co/docs/trl/main/en/sft_trainer | 2026-12-27 | 2027-03-31 |
| SFT evaluation and rate | `eval_strategy="no"`, 3 epochs, learning rate 2e-5, which is low for LoRA | https://huggingface.co/docs/trl/main/en/sft_trainer | 2026-12-27 | 2027-03-31 |
| Model dtype | A model passed as a string loads in float32 unless `dtype` is set in `model_init_kwargs` | https://huggingface.co/docs/trl/main/en/sft_trainer | 2026-12-26 | 2027-03-31 |
| Templates and reasoning | Some original DeepSeek templates drop text up to `</think>`, removing reasoning from the target | https://huggingface.co/docs/trl/main/en/chat_templates | 2026-12-26 | 2027-03-31 |
| DPO | `beta=0.1`, learning rate 1e-6, `max_length=1024`, `keep_start`, no evaluation | https://huggingface.co/docs/trl/main/en/dpo_trainer | 2026-12-27 | 2027-03-31 |
| GRPO | `max_completion_length=512`, which covers all turns and tool results when tools are used; `num_generations=8` | https://huggingface.co/docs/trl/main/en/grpo_trainer | 2026-12-27 | 2027-03-31 |
| GRPO metrics | `frac_reward_zero_std` (no-signal groups), `completions/clipped_ratio` (truncated completions) | https://huggingface.co/docs/trl/main/en/grpo_trainer | 2026-12-27 | 2027-03-31 |

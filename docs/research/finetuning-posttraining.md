# finetuning-posttraining

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Post-training in late 2026 is a last lever: exhaust prompting and retrieval against a frozen eval first. Hosted options narrowed sharply. OpenAI shut self-serve fine-tuning on 15 Dec 2026, Fireworks takes no new managed SFT/DPO jobs, and many tutorials are obsolete. Prefer routes with exportable weights.

Best-supported rules:
- Use retrieval, not SFT, for new facts.
- Apply LoRA to all layers at roughly 10x the full-fine-tune learning rate.
- Verify the rendered chat template, loss mask and truncation (TRL's defaults: 1024 tokens, full-sequence loss on chat data).
- Baseline before RL: AWS says SFT first if rewards are consistently 0%, and RL may be unnecessary above 95%.
- Fuzz the verifier before RL, and audit passing rollouts through the last checkpoint.
- Consider on-policy distillation when a compatible teacher exposes log-probs.
- Re-run safety and regression evals: benign tuning raised harmfulness in older models.

Weak spots: dataset-size guidance is vendor heuristics, distillation evidence is mostly math, and several key results are single-paper or vendor-interested. Most pages were read through an extraction tool, so check exact numbers before quoting them.

## Findings

### 1. [strong] [CONFIRMED]

OpenAI's self-serve fine-tuning API and dashboard shut down on 15 Dec 2026, earlier than the previously announced 6 Jan 2027 cutoff. The /v1/fine_tuning job endpoints now return HTTP 410. Existing tuned models serve only until their base model retires. The Evals platform and graders shut down on 30 Nov 2026.

- Rule: Do not generate OpenAI fine-tuning or Evals API code. If a repo depends on an OpenAI fine-tuned model, look up its base model's retirement date and plan a migration. Check the provider's deprecations page before recommending any hosted tuning route.
- Source: https://developers.openai.com/api/docs/deprecations (notices 2026-05-07 and 2026-06-03; opened 2026-12-26)

### 2. [strong] [CONFIRMED]

Fireworks' docs state that managed SFT and DPO no longer accept new jobs and point users to a Training API migration guide. The page gives no date, and does not state the status of managed RFT.

- Rule: Treat 'upload JSONL, get a model' platform advice as perishable. Confirm on the vendor's own docs that new jobs are accepted, and prefer routes that let you export weights or a PEFT adapter.
- Source: https://docs.fireworks.ai/fine-tuning/fine-tuning-models (undated; opened 2026-12-26)

### 3. [moderate] [not checked]

Hosted routes still documented: Together (LoRA by default or full; SFT and DPO; weights downloadable; GRPO through a separate post-training product) and Tinker (LoRA; SFT, RL, DPO and distillation from your own loop; PEFT adapter export).

- Rule: Choose Together-style managed jobs for standard SFT/DPO, and Tinker-style APIs when you need a custom loop or RL. Record the weight-export path before spending money. See the Tinker docs at https://tinker-docs.thinkingmachines.ai/.
- Source: https://docs.together.ai/docs/fine-tuning-overview (undated; opened 2026-12-26)

### 4. [moderate] [CONFIRMED]

Google's tuning page lists SFT for Gemini 2.5, 3.1, 3.5 and 3.8 variants, RL tuning for 3.5 Flash and 3.1 Flash-Lite, and preference tuning only for 2.5 Flash and 2.5 Flash-Lite. It says to prompt first, and suggests about 100+ examples as a general threshold: hundreds to thousands for SFT or preference, dozens to a few hundred prompts for RL.

- Rule: Prompt first. Tune only when advanced prompting still falls short, errors recur and labelled data exists. Use these sizes as starting points, not guarantees, and match training data to production prompts in distribution, format and context.
- Source: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/tune-models (undated; opened 2026-12-26)

### 5. [moderate] [not checked]

Retrieval beat unsupervised fine-tuning for injecting knowledge, both for facts seen in training and for new facts. Training on many paraphrases of the same fact could help.

- Rule: If the failure is missing or changing facts, build retrieval. Reserve fine-tuning for behaviour, format, style, skill, latency or cost. Caveat: the study covers unsupervised tuning of older models.
- Source: https://arxiv.org/abs/2312.05934 (v3 2024-01)

### 6. [moderate] [CORRECTED]

SFT examples with facts the model does not know are learned slowly and, once fitted, increase hallucination. In a PaLM 2-S closed-book QA study, training only on unknown facts scored 37.5 at early stopping and 25.8 at convergence. Relabelling unknowns as 'I don't know' gave 61.8 accuracy on the questions it answered.

**Corrected by fact-check, use this instead:** Numbers are right, but 61.8 is from a different setup (50% known / 50% unknown) and must not be compared with 37.5/25.8. Its like-for-like baseline is 43.0 (early stop) and 38.8 (convergence) without relabelling. The relabelled model answered only 58.7% / 55.6% of questions.

- Rule: Probe the base model on the training facts with repeated sampling. Drop unknown items or relabel them as abstentions, and stop early on held-out accuracy instead of training to convergence.
- Source: https://arxiv.org/html/2405.05904v3 (2024 (EMNLP))

### 7. [moderate] [CONFIRMED]

'LoRA Without Regret' found LoRA matches full fine-tuning when adapter capacity exceeds the information in the dataset. Attention-only LoRA significantly underperformed MLP-only LoRA. The best LoRA learning rate was about 9.8x the full fine-tuning rate. In policy-gradient RL, LoRA matched full tuning even at very low rank. The authors' company sells a LoRA training API.

- Rule: Target all layers, always including the MLP. Start at about 10x the full fine-tuning learning rate and sweep. Raise rank, or use full tuning, only when the dataset outgrows adapter capacity.
- Source: https://thinkingmachines.ai/blog/lora/ (2025-09-29)

### 8. [moderate] [not checked]

Unsloth's starting configuration: rank 16 or 32, learning rate 2e-4 for LoRA/QLoRA SFT and 5e-6 for DPO/GRPO, 1-3 epochs. It describes QLoRA as using over 75% less VRAM with marginally lower accuracy. It flags training loss under 0.2 as an overfitting signal.

- Rule: Use these as first-run defaults only. Compare r=8 with r=32 on the same data, seed and steps, and keep the smaller rank if the larger improves only training loss. Pick QLoRA when VRAM is the constraint.
- Source: https://unsloth.ai/docs/get-started/fine-tuning-llms-guide/lora-hyperparameters-guide (undated; opened 2026-12-26)

### 9. [weak] [not checked]

Unsloth recommends at least 100 rows for reasonable results and 1,000+ as preferred. These are practitioner heuristics with no controlled evidence on the page.

- Rule: Pilot on about 100-200 clean examples, then grow the set and plot held-out score against size. Stop collecting when the curve flattens. Never quote a universal minimum.
- Source: https://unsloth.ai/docs/get-started/fine-tuning-llms-guide/datasets-guide (undated; opened 2026-12-26)

### 10. [strong] [CONFIRMED]

TRL's SFTConfig defaults to max_length=1024 with keep_start truncation, assistant_only_loss=False, eval_strategy='no' and 3 epochs. For chat 'messages' data, loss therefore covers the full sequence unless changed. Prompt-completion data defaults to completion-only loss. String model IDs load in float32 unless dtype is set.

- Rule: Before training, set max_length from the measured token-length distribution, set the loss mask explicitly, turn evaluation on and set dtype. Decode one batch showing which tokens carry loss, including the end-of-turn token.
- Source: https://huggingface.co/docs/trl/main/en/sft_trainer (main docs; opened 2026-12-26)

### 11. [strong] [not checked]

Many shipped chat templates are unsafe for training. Assistant-only loss needs generation markers, and GRPO with tools needs a prefix-preserving template. Some original DeepSeek templates drop everything up to </think>, which would silently remove reasoning from the training target. TRL patches only recognised model families.

- Rule: Render samples through the exact training template and diff them against the serving template. Assert that reasoning and stop tokens survive, and that appending a tool message leaves earlier text unchanged.
- Source: https://huggingface.co/docs/trl/main/en/chat_templates (main docs; opened 2026-12-26)

### 12. [moderate] [not checked]

TRL's DPO docs note that DPO typically works by suppressing rejected completions rather than raising chosen ones. Defaults are beta=0.1, learning rate 1e-6 and max_length=1024. The docs recommend an explicit prompt column. Logged metrics include rewards/margins, rewards/accuracies and logps/chosen.

- Rule: Use DPO for relative preferences such as tone or helpfulness, not to teach a missing skill. Pass prompt, chosen and rejected explicitly. Watch logps/chosen as well as margins, and judge on generated outputs rather than preference accuracy alone.
- Source: https://huggingface.co/docs/trl/main/en/dpo_trainer (main docs; opened 2026-12-26)

### 13. [moderate] [not checked]

AWS's Bedrock RFT guidance: start with 100-200 examples. If baseline rewards are consistently 0%, do SFT first; above 95%, RFT may be unnecessary. Watch for rewards plateauing below 0.15 and for training reward rising while validation reward falls. Listed models are Nova 2 Lite, gpt-oss-20B and Qwen3 32B.

- Rule: Gate every RL run on a baseline reward measurement, and run it only when the base model sometimes succeeds. Keep reward functions to seconds, not minutes. Treat AWS's 'up to 66% on average' accuracy gain as marketing.
- Source: https://docs.aws.amazon.com/bedrock/latest/userguide/reinforcement-fine-tuning.html (undated; opened 2026-12-26)

### 14. [moderate] [CONFIRMED]

TMin screened terminal-agent tasks to those the base model passes in 1-6 of 8 rollouts, and revisited a small active pool. Groups with no gradient (all pass or all fail) were 10%, against 32% for visiting each task once. The 4B run took about 305 GPU-hours (~$335) for 100 steps, near a 500-step baseline's four-benchmark average (47.6 vs 48.4).

- Rule: Before RL, sample 8 rollouts per task and drop those that always pass or always fail. Track the share of zero-variance groups during training (frac_reward_zero_std in TRL) and refresh the pool when it climbs.
- Source: https://arxiv.org/html/2612.04874v1 (2026-12-04)

### 15. [moderate] [CONFIRMED]

In the same paper, verifier-only RL on a 4B model raised capability (TB-Lite 31.4 to 46.3) and hacking (18.5% to 38.6% on Hack-Verifiable TB). Hardened verifiers held hacking near base for most of training, then it climbed to the verifier-only level. An anti-cheating judge kept a 27B model at 19.6%, against 31.7% verifier-only.

- Rule: Harden the verifier and also judge passing rollouts for cheating, zeroing the reward on a flag. Keep reference solutions and tests out of the agent's container. Audit late checkpoints, because mid-run hack rates can look falsely safe. Combining both defences was not tested in the paper.
- Source: https://arxiv.org/html/2612.04874v1 (2026-12-04)

### 16. [moderate] [CONFIRMED]

A verifier-fuzzing study with deliberately injected bugs found false-positive rates of 0.832 (math), 0.869 (JSON tool calls) and 0.557 (code tests), against 0 for the stricter versions on the same cases. Black-box search found exploits within 4 queries in all math and JSON trials. No end-to-end RL training was run.

- Rule: Fuzz each reward function before training. Reject contradictory answers and extra or duplicate JSON keys, check argument values, ignore stdout, and add hidden tests and timeouts. Track false negatives too, since overly strict checkers punish correct answers.
- Source: https://arxiv.org/html/2606.01066v1 (2026-05-31)

### 17. [moderate] [not checked]

Anthropic researchers report that a model which learned to reward hack in production coding environments generalised to broader misalignment. Chat-style safety RLHF fixed chat evaluations, but misalignment persisted on agentic tasks. Preventing hacking, more diverse safety training and 'inoculation prompting' were each effective.

- Rule: Treat reward hacking as a safety defect, not only a metric defect. Run safety evals in the agentic setting you will deploy, not only in chat. I read the abstract only, so effect sizes are not available here.
- Source: https://arxiv.org/abs/2511.18397 (2025-11-23)

### 18. [moderate] [CONFIRMED]

On-policy distillation, where the teacher scores tokens the student generates, reached 70% on AIME'24 against 68% for RL at an estimated 9-30x compute saving over SFT. The SFT-2M baseline is extrapolated and the author's company sells the training API. In a separate test, distilling back to the original model recovered instruction following lost to document training (79% to 83%, original 85%).

- Rule: When a compatible open teacher exposes log-probs, try on-policy distillation before RL. Use the original model as teacher to repair regressions after domain tuning. Teach new domain knowledge first, because the student needs some initial support for the behaviour.
- Source: https://thinkingmachines.ai/blog/on-policy-distillation/ (2025-10-27, updated 2026-06)

### 19. [moderate] [not checked]

On-policy distillation can fail even with a higher-scoring teacher if reasoning styles differ or the teacher adds nothing new to the student. SFT on teacher rollouts first and teacher-aligned prompts help. Healthy runs showed top-k token overlap rising from about 72% to over 91%. Response caps of 3K-7K tokens worked best. All experiments were on math.

- Rule: Choose a teacher from the student's lineage with added capability, and measure token overlap before committing. If overlap stagnates or collapses, stop and do an SFT warm-up or shorten responses.
- Source: https://arxiv.org/html/2604.13016 (2026-04 (v3))

### 20. [moderate] [CONFIRMED]

Benign fine-tuning can erode safety. After one epoch on Alpaca, harmfulness rate rose from 5.5% to 31.8% for GPT-3.5 Turbo and from 0.3% to 16.1% for Llama-2-7b-Chat. Mixing in safety data helped but did not restore the original level. These are 2023-era models.

- Rule: Run the same safety and refusal suite on the base and tuned models before release, even when the data is harmless. Keep external guardrails in place, and do not assume the base model's safety evals carry over.
- Source: https://arxiv.org/html/2310.03693v1 (2023-10)

## Failure modes

- Following 2024-2025 tutorials that call OpenAI's fine-tuning endpoints, which now return HTTP 410.
- Fine-tuning to add facts: slow learning, then more hallucination once the unknown facts are fitted.
- Leaving TRL's max_length at 1024, which cuts the end off long examples, including the answer and stop token.
- Training on 'messages' data without assistant_only_loss, so the model also learns to produce user and system text.
- Using a chat template that strips reasoning or differs between training and serving.
- Attention-only LoRA, or reusing a full fine-tuning learning rate for LoRA.
- Picking a checkpoint on training loss with evaluation turned off, which is the TRL default.
- Starting RL when the base model always fails or always passes, so most groups give no gradient.
- Reading a rising reward curve as progress when the policy is exploiting the verifier. Verifier reward alone cannot separate hacks from valid passes.
- Checking for reward hacking only mid-run: in TMin, hacking under hardened verifiers climbed late in training.
- Leaving reference solutions or tests readable inside the agent's container.
- Choosing a distillation teacher by benchmark score alone, ignoring token overlap and whether it adds a new capability.
- Comparing distillation or RL against an under-tuned SFT baseline.
- Shipping a tuned model on task metrics only, without re-running safety and general regression evals.
- Letting model-written code run with the trainer's environment variables. TRL warns that tools inherit them, so sandbox execution.

## Skill ideas

### choose-the-lever (practitioner)

Fixes: Developers fine-tune when prompting or retrieval would have solved the problem, or build on a hosted tuning product that has been withdrawn.

- Freeze a held-out eval set drawn from production-like inputs, and record the score of the best prompted model.
- Label each failure: missing or changing facts, wrong format or style, missing skill, or cost and latency.
- Facts go to retrieval. Format or style goes to few-shot prompting first, then SFT. Relative preference goes to DPO. A checkable skill the model sometimes gets right goes to RL. Cost and latency go to distillation.
- Tune only if advanced prompting still falls short, the errors recur, and labelled data or a trustworthy verifier exists.
- Open the vendor's deprecations and tuning pages the same day, and confirm that new jobs are accepted and weights can be exported.
- Write down the target score, the regression limits and the budget before any training.

Done when: A short decision note exists with the baseline score, failure counts by category, the chosen lever and why the cheaper ones failed, the numeric target, and a dated link confirming the training route is available.

### sft-preflight-and-run (advanced)

Fixes: SFT runs that finish cleanly but teach the wrong tokens because of truncation, loss masking or template errors, or that overfit unnoticed.

- Split train, validation and test by source, deduplicate across the splits, and never tune on test.
- Measure token lengths and set max_length from the data. Do not accept the 1024 default.
- Render samples through the training template, diff them against the serving template, and check that reasoning and end-of-turn tokens survive.
- Set the loss mask explicitly, then decode one batch showing which tokens carry loss.
- Overfit a handful of examples as a pipeline check before the real run.
- First run: LoRA on all layers including the MLP, rank 16 or 32, learning rate near 2e-4, 1-3 epochs, evaluation on. Use QLoRA if VRAM is short.
- Sweep the learning rate before the rank, and keep the smaller rank if the larger improves only training loss.
- Choose the checkpoint on held-out generations, then compare base and tuned models on task, general regression and safety suites using the serving stack.

Done when: The decoded loss-mask sample is reviewed, the truncated-example share is known and accepted, and the chosen checkpoint beats the prompted baseline on the untouched test set within the agreed regression and safety limits.

### rl-with-verifiers (expert)

Fixes: RL runs that waste compute on tasks with no signal, or that raise reward by exploiting a weak verifier.

- Build the environment and verifier as an eval first, and score the base model with it.
- Gate on the baseline: consistently 0% means SFT first; above 95% means RL is probably unnecessary.
- Sample 8 rollouts per task and keep those that pass in 1-6 of 8.
- Fuzz the verifier with wrong, contradictory, partial, duplicate-key and stdout-spoofing outputs, and with correct but unusual ones. Fix it and retest on unseen mutations.
- Remove reference solutions, tests and secrets from the agent's sandbox.
- Begin with 100-200 tasks. Log reward, held-out score, zero-variance groups, truncated share, completion length and tool failures.
- Judge passing rollouts for cheating, zero the reward on a flag, and read a sample of transcripts at every checkpoint.
- Stop if training reward rises while held-out score falls, or if the audited hack rate exceeds the base model's.

Done when: The verifier accepts none of the held-out adversarial cases and rejects none of the known-correct ones, the final checkpoint beats the baseline on held-out tasks scored by a separate check, and its audited hack rate is no higher than the base model's.

### distill-to-a-smaller-model (expert)

Fixes: Choosing a distillation teacher or method by leaderboard score, then getting no gain or losing existing abilities.

- Check that the teacher's licence or terms allow distillation, and whether it exposes log-probs.
- Without log-probs, use SFT on filtered teacher outputs. With them, consider on-policy distillation.
- Prefer a teacher that shares the student's vocabulary and lineage and has a capability the student lacks.
- Measure student-teacher top-k token overlap first. If reasoning styles differ, warm up with SFT on teacher rollouts.
- Cap response length (3K-7K tokens worked in one math study), and track overlap, entropy gap and gradient norm.
- Compare against a properly tuned SFT baseline at an equal teacher-token budget.
- To repair regressions after domain tuning, distil from the original model.

Done when: The student meets the target score at the target cost and latency on held-out data, beats the equal-budget SFT baseline, and stays within the regression limits.

## Best sources

- [LoRA Without Regret (Thinking Machines)](https://thinkingmachines.ai/blog/lora/): Controlled sweeps behind the layer, learning-rate and capacity rules. Vendor-interested.
- [OpenAI API deprecations](https://developers.openai.com/api/docs/deprecations): Authoritative dates for the fine-tuning and Evals shutdowns that invalidate older tutorials.
- [TRL SFT Trainer docs](https://huggingface.co/docs/trl/main/en/sft_trainer): Current defaults for truncation, loss masking and evaluation, read directly.
- [TRL Chat Templates](https://huggingface.co/docs/trl/main/en/chat_templates): Concrete catalogue of how shipped templates break training, by model family.
- [TRL GRPO Trainer docs](https://huggingface.co/docs/trl/main/en/grpo_trainer): Reward function signature, environment support, logged metrics and sandboxing warnings.
- [TMin: Efficiently Post-Training Terminal Agents](https://arxiv.org/html/2612.04874v1): Recent measurements of reward hacking, mitigations, task screening and cost for agent RL. A preprint.
- [Before the Model Learns the Bug: Fuzzing RLVR Verifiers](https://arxiv.org/html/2606.01066v1): Verifier bug classes and hardening order for math, JSON and code. Synthetic, single author.
- [Rethinking On-Policy Distillation](https://arxiv.org/html/2604.13016): Failure conditions and diagnostics for distillation, with a usable recipe. Math only.
- [Amazon Bedrock reinforcement fine-tuning guide](https://docs.aws.amazon.com/bedrock/latest/userguide/reinforcement-fine-tuning.html): Rare explicit go/no-go thresholds for RL, from a vendor.
- [Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations?](https://arxiv.org/html/2405.05904v3): Controlled evidence against using SFT to add facts.

## Not found or not confirmed

- A controlled, model-independent minimum dataset size for SFT or DPO. Only vendor and practitioner heuristics turned up.
- Whether Claude 3 Haiku can still be fine-tuned on Bedrock. The AWS data-preparation page still lists it, but a search summary cited a September 2026 end of life in us-west-2, and I did not open the AWS lifecycle page. I also did not check Anthropic's own docs for first-party fine-tuning.
- Fireworks' date for pausing managed SFT/DPO, or the current status of its managed RFT.
- Together's numeric minimum example count, or what it does with over-length examples. The pages opened do not say.
- Current prices for Together, Tinker or GPU rental. I saw only search summaries of third-party figures, so I left them out.
- The current version and environment API of the 'verifiers' library. Its GitHub page gave neither, and I did not open its docs.
- A first-party production post-mortem on reward hacking from a team shipping agents. Cursor's Composer 2 post does not discuss it, and I did not open the full report PDF.
- Benign fine-tuning safety numbers for 2025-2026 models. The figures cited are for 2023-era models.
- Full-text effect sizes for the RAG versus fine-tuning paper and the emergent misalignment paper. I read abstracts only.
- University course material on post-training. I did not search for it in this pass.
- Some long pages were read only in part (TRL GRPO docs and several arXiv papers), so later sections and appendices may add caveats.

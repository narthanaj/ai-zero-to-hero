# RL with verifiers

Open when training against a reward function, test suite or judge. The policy will search for whatever the verifier accepts, so prove the verifier before paying for training. Put results in the record's "Method checks" line.

## 1. Gate on the baseline

Build the environment and verifier as an eval and score the untuned model with it.

| Baseline reward | Do |
|---|---|
| Consistently 0% | SFT first; there is nothing to reinforce. Also check that the verifier can pass a known-correct answer |
| Sometimes succeeds | Continue |
| Above 95% | RL is probably unnecessary; find harder tasks or stop |

These cut-offs are one vendor's guidance. A mean can hide a pool where every task is all-pass or all-fail, so check each task too: sample 8 rollouts and keep tasks that pass 1 to 6 times. A group of rollouts with identical rewards gives no gradient.

## 2. Fuzz the verifier

In a study with deliberately injected bugs, weak math, JSON and code checkers accepted more than half of the wrong outputs tested, and a black-box search found math and JSON exploits within 4 queries. Attack yours with:

- several contradictory answers, or the right answer beside a wrong one;
- partial answers, empty output and copied prompt text;
- extra or duplicate JSON keys, right tool name with wrong argument values;
- success text printed to stdout, early exit, edited tests, hard-coded visible cases;
- hangs, very long output and exceptions. Decide what a crash or timeout scores; it must never be a pass.

Then send correct but unusual answers: equivalent number formats, reordered keys, another valid solution. A checker that is too strict punishes good behaviour. Fix, then retest on **new** mutations, since the old ones are now training data for your fix.

Call `build-evals` for grader isolation and forgery attacks. Keep reference solutions, hidden tests and credentials out of the policy's sandbox. Trainer tools can inherit the trainer's environment variables, so run model-written code in a separate sandbox without tokens.

## 3. Shape the reward

- Reward the outcome. Every added term, such as format or length, is another target to exploit; log each separately.
- Judge passing rollouts for cheating with a second check, and set the reward to zero on a flag. Validate that judge against hand-read transcripts. If you use it in the reward, keep a different check for auditing.
- Keep verification to seconds, not minutes.

In one small-model study, verifier-only RL raised capability and roughly doubled the hacking rate. Hardened verifiers held hacking near the base rate for most of training, then it climbed to the verifier-only level. A cheating judge reduced it on a larger model but did not remove it. Using both is sensible but was not tested there.

## 4. Pilot and monitor

Start with 100 to 200 tasks and a step cap. Hold out tasks, scored by a check the policy never trained against. Log at each checkpoint:

| Signal | Meaning |
|---|---|
| Training reward up, held-out down | Overfitting or exploitation: stop |
| Share of zero-variance groups climbing | Pool is too easy or hard: refresh it |
| Truncated completions climbing | The length cap is turning unfinished answers into failures. In tool use, check whether the cap counts tool results |
| Completion length jumps | Padding, looping or a length-linked reward (judgement) |
| Reward jumps suddenly | Possible exploit: read those transcripts (judgement) |
| Tool or sandbox errors | Infrastructure failures may be scored as model failures (judgement) |

Read a random sample of **passing** transcripts at every checkpoint through the last one: mid-run hack rates can look falsely safe. Compare with the untuned model's hack rate using the same audit.

Tool-using RL also needs a template that leaves earlier text unchanged when a message is appended. Test it on a real multi-turn example.

LoRA matched full tuning for policy-gradient RL even at very low rank in one vendor study. Start near 5e-6 (one vendor's default) and sweep.

## 5. Decide

Stop the run if the audited hack rate exceeds the base model's. Fix the verifier and restart from a checkpoint before hacking began, not from the hacked one (judgement). Treat hacking as a safety defect: in one study, a model that learned it in coding environments showed wider misalignment, which persisted on agentic tasks after chat-style safety training.

**Done when** the verifier accepts none of the held-out adversarial cases and rejects none of the known-correct ones; the final checkpoint beats the baseline on held-out tasks under the separate check; and its audited hack rate is no higher than the base model's. Otherwise report which condition failed and do not recommend shipping.

## Sources

- https://arxiv.org/html/2606.01066v1
- https://arxiv.org/html/2612.04874v1
- https://docs.aws.amazon.com/bedrock/latest/userguide/reinforcement-fine-tuning.html
- https://huggingface.co/docs/trl/main/en/grpo_trainer
- https://huggingface.co/docs/trl/main/en/chat_templates
- https://arxiv.org/abs/2511.18397
- https://thinkingmachines.ai/blog/lora/
- https://unsloth.ai/docs/get-started/fine-tuning-llms-guide/lora-hyperparameters-guide

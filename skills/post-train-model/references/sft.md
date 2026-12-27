# SFT and DPO

Open when the lever is supervised fine-tuning or preference tuning. Do the token checks in `SKILL.md` step 3 first. Put results in the record's "Method checks" and "Runs" lines.

## Data

- **Match production.** Use the same system prompt, context layout, tool schemas and input mix as live traffic. Include cases where the right output is to refuse, ask or abstain, if the product needs them.
- **Probe for unknown facts.** If targets state facts, sample the base model several times on each fact. When it never gets one right, drop the example or change the target to an abstention. In one closed-book study, fitting unknown facts lowered accuracy between early stopping and convergence. Relabelling them as "I don't know" raised accuracy on answered questions, but the model then answered fewer of them, so report coverage as well.
- **Size by curve.** No controlled minimum exists; published figures are vendor heuristics. Pilot on about 100 clean examples, one vendor's suggested floor, then grow the set and plot held-out score against size. Stop collecting when it flattens.
- **Read the targets.** The model copies their flaws. Check a random sample against the rubric used in the eval.

## Starting values

Use these for a first run, then sweep. They are practitioner defaults, not optima.

| Setting | Start | Why |
|---|---|---|
| Adapter | LoRA; QLoRA if memory is the limit | Matched full tuning while adapter capacity exceeded the information in the data |
| Layers | All, always including the MLP | Attention-only did significantly worse than MLP-only in one controlled study |
| Rank | 16 or 32 | Raise it only when the dataset outgrows the adapter |
| Learning rate | 2e-4 for LoRA SFT | LoRA's best rate was about 10x the full-tuning rate in the same study, so do not reuse a full-tuning value |
| Epochs | 1 to 3 | More raises overfitting risk |

Name target modules for the actual architecture, then print the trainable parameters by module. A pattern that matches nothing in the MLP fails silently.

## Running

1. Sweep learning rate before rank. If the best value sits at the edge of the range, widen it.
2. Compare ranks on the same data, seed and steps. Keep the smaller if the larger improves only training loss.
3. Use the same step count across a sweep, and pick the checkpoint by held-out generations.
4. With gradient accumulation, confirm the trainer normalizes loss by the total count of loss-bearing tokens. `run-ml-experiment` covers the parity test.
5. With packing, confirm that attention and position IDs reset at example boundaries (judgement).

Where to look first (judgement):

| Symptom | Look at first |
|---|---|
| Never stops, or writes the user's turn | End-of-turn token outside the mask or truncated; loss on user text; wrong stop token when serving |
| Good in the trainer, bad when served | Template, system prompt, adapter not loaded, precision |
| Training loss falls, held-out score does not | Overfitting, duplicates, targets unlike the eval |
| Neither moves | Learning rate, frozen modules, empty mask |
| Confident false answers rise | Unknown facts in the targets; stop earlier |
| Other abilities drop | Too many steps or too narrow data; mix in general examples |

## DPO

- Use it for relative preferences, after SFT if the model cannot yet produce the good answer.
- Pass `prompt`, `chosen` and `rejected` explicitly. Chosen and rejected should differ in the quality you care about; check first whether length or formatting alone predicts the winner (judgement).
- Start lower than SFT: 5e-6 is one vendor's LoRA default, and library docs suggest about 1e-5 for adapters. Sweep from there.
- Watch the log-probability of chosen answers beside the margin. DPO often widens the margin by suppressing rejected answers, so a falling chosen probability is not a failure by itself. Compare generated outputs with the pre-DPO model; stop or lower the learning rate if they get worse.
- Do not select on preference accuracy; it can rise while real answers get worse.

**Done when** the record shows the unknown-fact probe (or "no factual targets"), trainable modules, the learning-rate sweep, and held-out generation scores for each candidate checkpoint. A sweep skipped for budget is recorded as such.

## Sources

- https://thinkingmachines.ai/blog/lora/
- https://unsloth.ai/docs/get-started/fine-tuning-llms-guide/lora-hyperparameters-guide
- https://unsloth.ai/docs/get-started/fine-tuning-llms-guide/datasets-guide
- https://arxiv.org/html/2405.05904v3
- https://huggingface.co/docs/trl/main/en/sft_trainer
- https://huggingface.co/docs/trl/main/en/dpo_trainer
- https://www.huggingface.co/blog/gradient_accumulation

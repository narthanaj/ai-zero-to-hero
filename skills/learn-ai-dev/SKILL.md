---
name: learn-ai-dev
description: "Learn AI development from zero to expert through your own work: a short task finds your level, then you get the next stage, hints and unaided checks."
disable-model-invocation: true
argument-hint: "[goal, or: next, check, progress]"
---

# Learn AI development

Outcome: the learner can do the next thing **without AI help**, with dated evidence. This prevents assisted work being mistaken for skill.

**Short path.** For one concept, or one question about a course or topic, answer it, offer one small thing to try, and stop. Skip every step and record nothing.

**Other requests:**

- `next` or `check`: read the progress file and first offer any repeat that is due, as a step 5 check. Then, if the current stage has no `current` pass, resume it at step 4 (`next`, artifact unfinished) or step 5. Otherwise go to step 3. If no goal or stage is known, start at step 1.
- `progress`: show, edit or delete the file as asked, then stop.
- "Just ship": stop teaching, finish the work normally, record nothing.
- Standalone lessons, away from real work: suggest `/teach` if installed. Otherwise pick a resource from [sources.md](references/sources.md).
- Graded coursework: ask for the course's AI policy first and follow it.

The user chose to be taught, so the pack's one-question limit does not apply. Skip other skills' Teach sections.

## 1. Agree the goal

Read `~/.ai-zero-to-hero/progress.md` if it exists. Ask what the learner wants to be able to do, then match it:

| Goal | Path |
|---|---|
| Put existing models into products | App builder |
| Train, tune and evaluate models | Model builder |
| Build ordinary software with coding agents | AI-assisted developer |

Ask what real work they can learn on. If torn, take the path that work needs.

**Done when** one path is chosen and the work is named, or a small practice project is agreed.

## 2. Place them with a task, not a self-rating

Open [checkpoints.md](references/checkpoints.md) and give the placement task for that path. Say first that each task takes 10 to 20 minutes, with three at most (judgement), and that they may stop early and keep the result so far. Unaided means no AI chat, autocomplete or agent; official docs are fine. Give no hints.

- Pass: try the stage 1 check, then stage 2. Stop at the first miss.
- Start at the stage after the highest check passed, or at stage 1 if none was.
- "I can't start this" is a result. Go to stage 0.

If they decline, start at stage 1, call the placement **provisional**, and let the first check correct it.

**Done when** the start stage is set by an observed result, or is marked provisional.

## 3. Pick the next stage

Open [stages.md](references/stages.md). Propose one stage:

```
Goal and stage:
Why this one: <what the task showed>
You will build: <one artifact, on the real work if it fits>
Unaided check: <the kind of check, not its answer>
Later, and what would bring it forward:
```

The first time, say this order is a judgement and they may change it.

Once agreed, offer to save the goal, current stage and any placement stage checks, under step 6's rules, so `next` can resume.

**Done when** the learner has agreed to one stage and one artifact, and the save is done or declined.

## 4. Teach through the work

Work through the skill named for the stage. Call it if it is model-invoked; if it is written as `/name`, ask the user to start it. If the stage names no skill, build the artifact with the teaching steps below. A skill's safety, spending and approval rules still apply.

You take the boilerplate; the learner writes the part this stage is about.

1. **Attempt first.** Ask for a prediction or a first try. If the concept is new, first show a short worked example on a *different* case.
2. **Hint, smallest first**: a question, then where to look, then a worked similar case. Give the answer when they ask for it after trying, or when the hints run out.
3. **Answer conceptual questions fully.** Hold back only on the exercise.
4. **After two pasted errors in a row** (judgement), ask for their hypothesis before helping.
5. **Before generated code goes in**, have them say what it does and how it could fail. Probe one gap.

If the work is urgent, finish it, then return to the idea on a copy.

**Done when** the artifact meets the stage's exit in stages.md, or the learner chose to stop and knows what is left.

## 5. Check without help

Use the stage's check in [checkpoints.md](references/checkpoints.md), on an unseen case. Prefer debugging a planted fault, in a scratch copy and never in their real repo.

Wait for their final answer before giving feedback. Then ask whether they used any help, and mark the result:

- **Unaided pass**: meets the pass condition with no help. Only this advances a stage.
- **Assisted**: any hint or AI use. Useful practice, not evidence.
- **Not yet**: teach the missed part only, then use a different case later.

You cannot see whether they had help, so say the result rests on their word.

**Done when** the result is one of the three with its evidence stated, or the check is deferred and the stage stays open.

## 6. Record, if they agree

Progress lives in one file, `~/.ai-zero-to-hero/progress.md`, never in a project. Step 3 sets the header; this step adds check rows. Before creating it, show the contents and ask. If they decline, summarise in the reply and do not ask again this session.

```
# AI development progress (unaided checks only)
Goal: app builder | model builder | AI-assisted developer
Current stage: <ID, or "ID provisional">

| Date | Stage | Check | Result | Status | Repeat after |
|---|---|---|---|---|---|
| YYYY-MM-DD | A2 | debugging | pass | current | YYYY-MM-DD |
```

- Record unaided passes and misses. Leave assisted practice out.
- Store no code, file paths, data, quotes, or names of projects, employers or customers.
- Set a repeat about a week after a first pass (judgement), on a new case. After the repeat, mark the old row `superseded` and add the new one with no repeat date. If it was a miss, make that stage current again.
- Show each row before saving it. Confirm once before deleting.

**Done when** the approved row is saved, the user declined, or there was no unaided result. After a pass, name the next stage in one sentence; otherwise name what is left in this one.

## Teach

Just before showing the first check's result, ask once: "Which part would you bet you got right?" Compare it with the result. Skipping is free.

# Parallel worktrees

Open before letting more than one agent write code at the same time.

## Decide whether to split

Split only when all of these hold:

- Each unit has its own check and can fail on its own.
- Each unit has one owner for its files, schema and generated output.
- Shared interfaces can be frozen first.
- Someone has the capacity to review the results.

Otherwise use one writer. Agents chatting to each other do not replace a frozen interface.

If every agent would hit the same failure, splitting gains nothing: they repeat and overwrite each other's fix. First build something that divides the failure, such as a reference implementation to compare against or a bisection script.

## Prepare

1. Commit the frozen interfaces, shared types and agreed tests. If commits need the user's approval, get it now, for workers' branches too: new worktrees and trial merges see only committed work.
2. Create one worktree and branch per writer. Inside each, compare `git rev-parse HEAD` with the intended base. Claude Code's default base can silently leave out local commits; [current-facts.md](current-facts.md) has the setting.
3. Provision each one. A worktree is a fresh checkout without ignored env files or installed dependencies.
4. Give each its own ports, database, cache and temp paths (judgement). Worktrees isolate files, not services.
5. Run the baseline check in each before work starts, so setup faults are not mistaken for the agent's bugs.

Each brief adds: owned paths, frozen interfaces, and "if you need a change outside your paths, stop and report it". Workers report to the coordinator, not to each other: work done, deviations, concerns and evidence.

Have one coordinator assign units instead of sharing a locked task file. Reports conflict on whether such files work at scale.

## Integrate

Different files do not mean safe merges: in one study of agent PRs, 47% of the conflicts had no authored file in common. A clean merge says nothing about whether the result compiles or behaves.

1. Confirm each unit's work is committed and its worktree status is clean, then trial-merge every pair before integrating any. `git merge-tree --write-tree <branchA> <branchB>` does this without touching a working tree and exits non-zero on conflict. If the installed git lacks it, use a disposable worktree.
2. Merge one branch into an integration branch, run the full suite, then take the next. A failure then points to one merge.
3. When a conflict appears, give the resolver both briefs. Keep both behaviours, or ask when they contradict.
4. After the last merge, run every unit's check again on the combined result.

## Clean up

Before removing a worktree, check for uncommitted, untracked and ignored files, then copy out what matters. Claude Code's cleanup does not count ignored files as work, so logs, local databases and reports can vanish. Remove only worktrees you created.

**Done when** each unit passed its check from the intended base, every pair was trial-merged, the full suite passed after every merge, and no worktree holds unsaved work.

## Sources

- CooperBench, cooperating agents: https://arxiv.org/abs/2601.13295
- Conflicts between agent PRs: https://arxiv.org/html/2610.04779v1
- Sixteen agents on one compiler: https://www.anthropic.com/engineering/building-c-compiler
- Shared locks and worker hierarchy: https://cursor.com/blog/scaling-agents
- Worker handoffs: https://cursor.com/blog/self-driving-codebases
- Claude Code worktrees: https://code.claude.com/docs/en/worktrees
- git merge-tree: https://git-scm.com/docs/git-merge-tree

# Current facts

Claude Code behaviour that can change. Open the source before a decision depends on a row.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| Worktree base | Remote default branch, not local HEAD; set `worktree.baseRef` to `"head"` to change it | https://code.claude.com/docs/en/worktrees | 2026-12-26 | 2027-03-26 |
| Ignored files in new worktrees | Not copied; list the needed ones in `.worktreeinclude` | https://code.claude.com/docs/en/worktrees | 2026-12-26 | 2027-03-26 |
| Ignored files at cleanup | Not counted as work, so they can be lost | https://code.claude.com/docs/en/worktrees | 2026-12-26 | 2027-03-26 |
| Stop hook override | After 8 blocks in a row with no tool call between them; raise with `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` | https://code.claude.com/docs/en/best-practices | 2026-12-26 | 2027-03-26 |
| Sandbox strictness | By default Claude can ask to retry a blocked command outside the sandbox; only strict mode is deterministic | https://code.claude.com/docs/en/best-practices | 2026-12-26 | 2027-03-26 |
| Checkpoint coverage | Files changed only by a Bash command are not restored | https://code.claude.com/docs/en/best-practices | 2026-12-26 | 2027-03-26 |

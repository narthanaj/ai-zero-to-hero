# Current facts

Claude Code behaviour that can change. Open the source before a decision depends on a row.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| Native `AGENTS.md` support | v2.1.277 or later. Before v2.1.281, some sessions, such as those on Amazon Bedrock or with telemetry disabled, read `CLAUDE.md` files only: update, or import `AGENTS.md` from a `CLAUDE.md` | https://code.claude.com/docs/en/memory | 2026-12-27 | 2027-03-27 |
| When `AGENTS.md` loads | By default, only if the working directory and those above it have no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md`. A personal `CLAUDE.local.md` therefore hides it. `~/.claude/CLAUDE.md` and `.claude/rules/` do not | https://code.claude.com/docs/en/memory | 2026-12-27 | 2027-03-27 |
| Loading both files | Import `@AGENTS.md` from `CLAUDE.md`, or set **Project instructions** in `/config` to `claude-md-and-agents-md`. In settings files this works at user, `--settings` or managed level; project and local settings are ignored | https://code.claude.com/docs/en/memory | 2026-12-27 | 2027-03-27 |
| `CLAUDE.md` symlinked to `AGENTS.md` | Read once. Edit the target, not the link. Use the import instead if anyone works on Windows | https://code.claude.com/docs/en/memory | 2026-12-27 | 2027-03-27 |
| Size guidance | Over 200 lines may reduce adherence; `@` imports do not reduce context | https://code.claude.com/docs/en/memory | 2026-12-27 | 2027-03-27 |
| Seeing what loaded | `/context all`, under **Memory files**. Before v2.1.280, `/memory` and `/context` did not list an `AGENTS.md` read directly: ask Claude what its project instructions say | https://code.claude.com/docs/en/memory | 2026-12-27 | 2027-03-27 |
| Hook exit codes | 2 blocks on events that can block. Other non-zero codes let the action proceed unless `onFailure` is `"block"` or valid JSON output decides | https://code.claude.com/docs/en/hooks | 2026-12-27 | 2027-03-27 |
| `onFailure: "block"` | v2.1.295 or later; v2.1.328 for `mcp_tool` hooks. Set on the hook object beside `type`. No effect on `Stop`, `SubagentStop`, `TaskCompleted`, `TeammateIdle`, or `async` and `asyncRewake` hooks | https://code.claude.com/docs/en/hooks | 2026-12-27 | 2027-03-27 |
| Hook matchers | Plain names match exactly; anything with regex characters is an unanchored regex. `mcp__memory` matches no tool; `mcp__memory__.*` matches the server's tools | https://code.claude.com/docs/en/hooks | 2026-12-27 | 2027-03-27 |
| Deny rules on Bash | Match command text. `Bash(rm *)` misses `/bin/rm` and `bash -c 'rm ...'`. Deny beats ask and allow, with no exceptions carved out by an allow rule | https://code.claude.com/docs/en/permissions | 2026-12-27 | 2027-03-27 |
| `Read` and `Edit` deny rules | Cover file tools and some recognised Bash commands, not a script that opens the file itself | https://code.claude.com/docs/en/permissions | 2026-12-27 | 2027-03-27 |
| Stop hook override | After 8 blocks in a row with no tool call between them; raise with `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` | https://code.claude.com/docs/en/best-practices | 2026-12-26 | 2027-03-26 |

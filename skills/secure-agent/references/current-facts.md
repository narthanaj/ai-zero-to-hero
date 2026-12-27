# Current facts

Settings, versions and lists that change. Open the source before a decision depends on a row.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| Claude Code Bash sandbox status | Docs say it is not a security boundary; use a container or VM to limit Claude Code itself | https://code.claude.com/docs/en/sandboxing | 2026-12-27 | 2027-03-27 |
| Sandbox fail-closed keys | `sandbox.enabled` and `sandbox.failIfUnavailable` true, `sandbox.allowUnsandboxedCommands` false | https://code.claude.com/docs/en/sandbox-admin-config | 2026-12-27 | 2027-03-27 |
| Outside the Bash sandbox | Built-in file and web tools, command hooks, local MCP servers, excluded commands | https://code.claude.com/docs/en/sandbox-admin-config | 2026-12-27 | 2027-03-27 |
| Credentials hidden from sandboxed commands by default | v2.1.341 or later: `~/.ssh` (except some public files), `~/.aws`, `~/.config/gcloud`, `~/.azure`, `~/.okta`, `~/.vault-token`, `~/.gnupg`, Terraform credentials, Claude Code sign-in tokens. Still readable: npm, GitHub CLI, Git over HTTPS, Docker, Kubernetes. Some Claude Desktop sessions leave the listed locations readable | https://code.claude.com/docs/en/sandbox-reference | 2026-12-27 | 2027-03-27 |
| `sandbox.credentials.preset` | `"standard"` in managed settings locks the hidden list on (v2.1.341 or later), though `filesystem.allowRead` can reopen a path and some Desktop sessions ignore it; `"none"` turns the list off | https://code.claude.com/docs/en/sandbox-admin-config | 2026-12-27 | 2027-03-27 |
| Sandbox platforms | macOS built in; Linux and WSL2 need `bubblewrap` and `socat`; not native Windows | https://code.claude.com/docs/en/sandbox-admin-config | 2026-12-27 | 2027-03-27 |
| Hook `onFailure: "block"` | v2.1.295 or later; v2.1.328 for `mcp_tool` hooks; no effect on Stop, SubagentStop, TaskCompleted, TeammateIdle or async hooks | https://code.claude.com/docs/en/hooks | 2026-12-27 | 2027-03-27 |
| claude-code-action default access | Only users with write access can trigger; `allowed_non_write_users` bypasses this | https://github.com/anthropics/claude-code-action/blob/main/docs/security.md | 2026-12-27 | 2027-03-27 |
| MCP revision | 2026-07-28 | https://modelcontextprotocol.io/specification/2026-07-28/changelog | 2026-12-26 | 2027-03-26 |
| OWASP LLM Top 10 | 2026 edition: 01 Prompt Injection, 02 Sensitive Information Disclosure, 03 Excessive Agency, 04 Supply Chain, 05 Data and Model Poisoning, 06 Unbounded Consumption, 07 Misinformation, 08 Hidden Context Exposure, 09 Vector and Embedding Weaknesses, 10 Improper Output Handling | https://genai.owasp.org/top-10-for-llm-applications-2026/ | 2026-12-27 | 2027-06-27 |
| MITRE ATLAS | 2026.12, released 2026-12-23; IDs move between releases | https://github.com/mitre-atlas/atlas-data/blob/main/CHANGELOG.md | 2026-12-27 | 2027-03-27 |
| NIST agent overlays | Not published, so no compliance claim is possible; planned for 2027 | https://csrc.nist.gov/projects/cosais | 2026-12-26 | 2027-03-26 |

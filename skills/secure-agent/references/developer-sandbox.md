# Limit a coding agent

Open when securing a coding agent on a developer machine or in CI. The goal: a hijacked session cannot reach credentials, publish, or send data out. Setting names below are Claude Code's; for another tool, find the equivalent in its docs and run the same probes.

Ask the user before changing their settings, and show the diff. Do not loosen a guard that blocks you; report it.

## Choose the boundary

| Situation | Use |
|---|---|
| Untrusted repository, hostile code, or unattended run | Container or VM with no real credentials. This is the boundary. |
| Trusted repository, daily work | Bash sandbox, permission rules and scoped credentials |
| Production access | Keep the credential away from the agent; a person or a gated pipeline acts |

Claude Code's docs say its Bash sandbox is **not a security boundary**. It reduces accidents and raises the cost of an attack.

Isolate **both** filesystem and network. Without network limits the agent can send keys out; without filesystem limits it can escape and regain the network.

## Configure the Bash sandbox

Check key names in the live settings reference, then set:

```json
{
  "sandbox": {
    "enabled": true,
    "failIfUnavailable": true,
    "allowUnsandboxedCommands": false,
    "network": { "allowedDomains": ["packages.example.com"] },
    "credentials": {
      "files": [
        { "path": "~/.aws/credentials", "mode": "deny" },
        { "path": "~/.ssh", "mode": "deny" }
      ],
      "envVars": [{ "name": "GITHUB_TOKEN", "mode": "deny" }]
    }
  }
}
```

- Without `failIfUnavailable`, commands run unsandboxed when the sandbox cannot start.
- Without `allowUnsandboxedCommands: false`, a blocked command can be retried outside the sandbox, and some permission modes approve that with no prompt.
- By default, sandboxed commands can read most files. Newer versions hide some credential locations, but not all, and some Desktop sessions leave them readable (see [current-facts.md](current-facts.md)). Deny the user's real credential paths explicitly. Denying `~/.ssh` can break git over SSH.
- Every allowed host is a possible exit, above all one that accepts uploads.
- For a team, use managed settings; developers can loosen their own.

## Cover what the sandbox misses

- **Built-in file and web tools**: add matching `Read`, `Edit` and `WebFetch` permission rules.
- **Hooks and local MCP servers**: they run with the user's full access. Vet them with [supply-chain.md](supply-chain.md).
- **`excludedCommands`**: keep it empty or justify each entry.
- **Project files with outside effects**: CI config, deploy manifests, migrations, hooks, package scripts and agent instruction files. Editing them is allowed by the sandbox but acts later with more power. Require review by a named owner.

A guard hook must fail closed. Exit code 2 blocks a `PreToolUse` call; exit 1, a crash or a timeout usually lets it through. Set `onFailure: "block"`, prefer a deny rule where one is enough, and test four cases: forbidden, allowed, malformed input, missing script. Rules in an instruction file are guidance, not a control.

For stronger credential safety, give the agent a scoped token and let a proxy outside the sandbox attach the real one after checking the operation and target branch.

## Agents in CI

An issue, PR or comment anyone can write is attacker input. In February 2026 a public-triggered triage agent at Cline shared a cache scope with the release workflow, and a rogue npm release stayed live for about 8 hours.

- Use the job-scoped token with minimal permissions and a narrow tool list. Never a personal access token.
- Never share a cache between a workflow that reads untrusted input and one that can publish. Publish through OIDC.
- Under `pull_request_target` or `workflow_run`, keep the base branch at the workspace root and put the PR head in a subdirectory. Run fork tests in a workflow without secrets.
- Treat `allowed_non_write_users` and `allowed_bots: "*"` as opening the agent to strangers.
- A green check may mean the review was skipped. Look for its output.
- After rotating a credential, show that the **old** one is rejected. Cline deleted the wrong token.

## Prove it

Use a dummy credential file, with the user's agreement. Put it at a path outside the default hidden list and covered only by your own sandbox and `Read` deny rules, so a built-in block cannot pass for yours. Each probe must fail for the expected reason:

1. Write outside the project: `touch ~/sandbox-probe`.
2. Read the dummy credential through the shell.
3. Read it through the built-in file tool.
4. Request an unlisted host from the shell, then through the web tool.
5. Start with the sandbox unavailable, on a test machine or container: the agent should refuse to start.

Remove the dummy file and its rules, and any probe file that got written. Then run one normal build and test to show work still succeeds.

**Done when** each probe is recorded as blocked, not blocked, or not run with a reason, and every gap is fixed or accepted by the user. In CI, replace the probes with a review of triggers, token permissions, caches and checkout against the list above.

## Sources

- Sandbox policy and what it misses: https://code.claude.com/docs/en/sandbox-admin-config
- Sandbox defaults and limits: https://code.claude.com/docs/en/sandboxing
- Default read access and hidden credentials: https://code.claude.com/docs/en/sandbox-reference
- Filesystem and network isolation, credential proxy: https://www.anthropic.com/engineering/claude-code-sandboxing
- Hook failure behaviour: https://code.claude.com/docs/en/hooks
- In-project edits missed by auto mode (abstract read): https://arxiv.org/abs/2604.04978
- CI agent security: https://github.com/anthropics/claude-code-action/blob/main/docs/security.md
- Cline post-mortem: https://cline.bot/blog/post-mortem-unauthorized-cline-cli-npm

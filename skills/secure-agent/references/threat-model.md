# Threat model and design choice

Open at step 2 when choosing the design, or when a session keeps all three legs. Record results in the step 5 report.

## State the attacker

Write three lines before judging any design:

- **Controls**: which text, files or records an outsider can write. Include profile fields, filenames, tickets and calendar invites.
- **Wants**: the harms, ranked. Usual set: secret leak, unauthorised write, code execution, phishing from a trusted sender.
- **Cannot do**: assumptions the design relies on, such as no access to the server code.

Then assume the attacker writes the model's output at every step. Any property that fails under that assumption has no control yet.

## Choose the most restrictive design that works

Start at the top and stop at the first one that does the job. The principle: once untrusted input is read, it must not be able to trigger a consequential action.

| Design | How it limits a hijack | What still gets through |
|---|---|---|
| Action selector | Model picks from fixed actions and never sees their output | A wrong pick from the list |
| Plan then execute | Tool sequence fixed before untrusted data is read | Injected **arguments**; validate them in code |
| Map-reduce | Each untrusted item is handled by an isolated call with no tools | A wrong value for that item |
| Dual LLM | A quarantined model reads the data; the privileged one sees only references | Wrong content behind a reference |
| Code then execute | Model writes a program first; data flows through it under policy | Bad values in permitted flows |
| Context minimisation | The prompt is dropped before results return to the user | Only covers injection from the prompt |

No single design is likely to be enough, so combine one with the gates in step 3.

For very high harm, track where each value came from and check that at the tool call, so an address taken from an email cannot become a payment recipient. In one benchmark this approach (CaMeL) completed 77% of tasks against 84% undefended. Measure the cost on the user's own tasks.

## Closing the exits

Cutting the outward leg is often the cheapest fix. Check each:

- Rendered output: block remote images, and show or allowlist link targets.
- Fetch tools: allowlist hosts. An allowed host that accepts uploads or public posts is still an exit.
- Redirects and DNS: recheck the final host and block private address ranges with a vetted library.
- Messages: fix recipients from the user's request or their verified contacts.
- Logs, traces, PR text and error reports: who can read them?

## Browser and computer-use agents

Prefer an API, then code or DOM access, then screenshots. In a small single-author study of consent pages, 7 of 10 attacks beat an instruction-only defence, while a service-side target check refused 70 of 70.

1. Run in a disposable VM or fresh profile with a low-privilege account and a host allowlist.
2. Derive the allowed action, account and target from the user's request before the first page loads. Page, document and screenshot text cannot grant permission.
3. Check in code before each action, including every action inside a batch, and recheck the target when it executes.
4. Require approval showing the real target for purchases, sending data, accepting terms and destructive changes.
5. Confirm the end state with an independent read.

## MCP servers you build

- Accept only tokens issued for this server. Use a separate credential upstream.
- A state handle is not proof of identity. Key state by the verified user plus the handle, and test that user B is refused with user A's handle.
- Start with read-only scopes and step up on demand. Avoid wildcard scopes.
- A proxy to a third-party login needs its own consent for each client.

For the rest of tool design, call `build-agent`.

## Mapping to standards

Map only when the user needs it, and write the version with every ID: `LLM03` meant Supply Chain in the 2025 OWASP list and means Excessive Agency in 2026. See [current-facts.md](current-facts.md). A mapping is an index, not evidence of a control.

## Sources

- Trifecta and exits: https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
- Agents Rule of Two: https://ai.meta.com/blog/practical-ai-agent-security/
- Design patterns: https://arxiv.org/html/2506.08837
- CaMeL: https://arxiv.org/abs/2503.18813
- Guarantees under attacker-controlled output: https://raw.githubusercontent.com/mlip-cmu/f2026/main/assignments/I4_agent_security.md
- Browser authority study (abstract read): https://arxiv.org/abs/2610.15138
- Browser agent safeguards: https://www.anthropic.com/research/prompt-injection-defenses
- MCP security: https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices

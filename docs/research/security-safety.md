# security-safety

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Assume prompt injection will succeed and limit what a hijacked agent can do. Adaptive attacks broke all 12 published defences tested, most above 90% success, and human red-teamers beat every challenge. Filters, prompts and classifiers therefore only reduce risk. The boundary has to come from architecture: break the lethal trifecta or apply the Rule of Two, isolate filesystem and network, keep credentials outside the sandbox, and authorise actions in code outside the model.

The clearest real incident is Cline (Feb 2026). An issue-triage agent shared a CI cache with the release workflow, the wrong token was revoked during rotation, and a rogue npm release stayed live for about 8 hours.

Current versions as of Dec 2026:
- OWASP LLM Top 10: 2026 edition (Excessive Agency now third).
- OWASP Agentic Top 10: "2026" edition, published Dec 2025.
- MITRE ATLAS: 2026.12.
- MCP spec: 2026-07-28.
- NIST agent overlays: unpublished, planned for 2027.

Most pages were read through a summarising fetch tool, several papers as abstracts only, so check exact wording before quoting. Snyk, Anthropic and Meta figures are vendor-reported.

## Findings

### 1. [strong] [CONFIRMED]

Adaptive attacks broke 12 of 12 published jailbreak and injection defences, most above 90% success although most had reported near-zero. Examples: Spotlighting and prompt sandwiching >95%, MetaSecAlign 96% (static 2%), Protect AI, PromptGuard and Model Armor >90%, PIGuard 71%, MELON 76-95%. In a 500+ participant contest every challenge was beaten; on a subset humans reached 100% versus 69% for automated search. The authors warn the figures are not directly comparable across defences.

- Rule: Never count a prompt, fine-tune or detector as the security boundary. Accept a defence only after attacks designed with full knowledge of it, including human attempts.
- Source: https://arxiv.org/html/2510.09023 (2025-10; USENIX Security 2026)

### 2. [moderate] [not checked]

An audit of 217 papers (198 evaluating defences) found only static attacks tested in 63% of highly cited papers, 68% of an arXiv sample and 96% of Scopus-only papers. Attacks tailored to the defence appeared in 16%, 11% and 0%. Repeated runs were reported in only 22-26%.

- Rule: When a vendor or paper quotes an attack success rate, ask for: adaptive or static, number of attempts, judge validation, and attacker knowledge. Without these, treat the number as uninformative.
- Source: https://arxiv.org/abs/2612.00254 (2026-12 (abstract only))

### 3. [strong] [CONFIRMED]

In NIST/CAISI AgentDojo tests on the Oct 2024 Claude 3.5 Sonnet, newly developed attacks raised hijack success from 11% to 81%. Separately, average success rose from 57% on one attempt to 80% after 25. The model is old, so the method matters more than the absolute rates.

- Rule: Run each injection case repeatedly (25 is the precedent), report per-task any-success alongside the average, and rank by harm. Rebuild attacks when the model or scaffold changes.
- Source: https://www.nist.gov/news-events/news/2025/01/technical-blog-strengthening-ai-agent-hijacking-evaluations (2025-01)

### 4. [strong] [not checked]

The lethal trifecta is private data, untrusted content and external communication in one agent. Exfiltration routes include HTTP tools, image loads, clickable links, email and pull requests. A single MCP server can supply all three.

- Rule: Tabulate every tool against the three legs, including combinations across MCP servers. If all three are present, remove one leg; cutting the exfiltration path is the usual vendor fix.
- Source: https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/ (2025-06-16)

### 5. [moderate] [not checked]

Meta's Agents Rule of Two allows at most two of: [A] untrustworthy inputs, [B] sensitive systems or private data, [C] state change or external communication, per session. All three require supervision. Meta calls it a supplement to least privilege and notes compliant designs can still fail, for example when users approve without reading.

- Rule: Label each agent session AB, AC or BC in the design doc. If it needs ABC, add human approval or another reliable validator, or split it into sessions so the A to B to C path is broken.
- Source: https://ai.meta.com/blog/practical-ai-agent-security/ (2025-10-31)

### 6. [moderate] [not checked]

Six architectural patterns constrain injected agents: action-selector, plan-then-execute, LLM map-reduce, dual LLM, code-then-execute and context-minimisation. The principle is that once untrusted input is ingested, it must not be able to trigger consequential actions. Plan-then-execute still lets injections alter action parameters. No single pattern is likely to suffice.

- Rule: Choose the most restrictive pattern that still does the job, starting from action-selector. With plan-then-execute, validate arguments in code as well as the tool list.
- Source: https://arxiv.org/html/2506.08837 (2025-06)

### 7. [moderate] [CONFIRMED]

CaMeL separates control and data flow from untrusted data and checks capabilities at each tool call. It completes 77% of AgentDojo tasks with provable security versus 84% undefended.

- Rule: For high-harm agents, budget for some utility loss and enforce provenance policy at the tool call. Measure the cost on your own tasks, since the published average comes from one benchmark.
- Source: https://arxiv.org/abs/2503.18813 (2025-06-24 (v2))

### 8. [moderate] [CONFIRMED]

Anthropic reports users accept 93% of manual permission prompts. Its auto mode classifier has 0.4% false positives (n=10,000) but misses 17% of real overeager actions (n=52) and 5.7% of synthetic exfiltration (n=1,000). It escalates after 3 consecutive or 20 total denials. Anthropic says it does not replace careful review on high-stakes infrastructure.

- Rule: Do not rely on frequent prompts as a control. Reserve human approval for a few irreversible or outward-facing actions, and let the sandbox handle routine ones.
- Source: https://www.anthropic.com/engineering/claude-code-auto-mode (2026; vendor-reported)

### 9. [moderate] [CONFIRMED]

An independent stress test on deliberately ambiguous tasks (128 prompts, 253 state-changing actions) found an 81.0% end-to-end miss rate for auto mode. 36.8% of actions were in-project file edits that never reach the classifier. The authors attribute the gap from Anthropic's figures to a different workload, not a contradiction.

- Rule: State authorisation scope explicitly (which environment, which resources). Put deny rules or review on in-project files with outside effects, such as CI config, deploy manifests and migrations.
- Source: https://arxiv.org/abs/2604.04978 (2026-04, v3 2026-10-22 (abstract only))

### 10. [strong] [not checked]

Sandboxing needs both filesystem and network isolation: without network limits an agent can exfiltrate SSH keys, and without filesystem limits it can escape and regain network access. Anthropic reports 84% fewer prompts internally. Its web version keeps git credentials outside the sandbox behind a proxy that validates each operation, including the target branch.

- Rule: Treat a sandbox with only one kind of isolation as incomplete. Give the agent a scoped credential and have an outside proxy attach the real token after checking the operation.
- Source: https://www.anthropic.com/engineering/claude-code-sandboxing (2025)

### 11. [strong] [CONFIRMED]

Claude Code docs say Bash sandboxing is not a security boundary. Without failIfUnavailable, Bash runs unsandboxed if the sandbox fails to start. Claude's file and web tools, command hooks, local MCP servers and excludedCommands fall outside its limits. Data can go to any allowed host, and hostname filtering leaves room for domain fronting.

- Rule: Set sandbox.enabled and failIfUnavailable to true and allowUnsandboxedCommands to false, deny credential paths, keep allowedDomains short, and add matching Read and WebFetch permission rules. Prove it: `touch ~/sandbox-probe` must fail. Use a VM or container for hostile code.
- Source: https://code.claude.com/docs/en/sandbox-admin-config (live docs, read 2026-12; settings change by version)

### 12. [strong] [CONFIRMED]

Real incident: Cline's issue-triage workflow ran claude-code-action with Bash and allowed_non_write_users "*", and shared a cache scope with the nightly release workflow. The report of Jan 1, 2026 went unaddressed until public disclosure on Feb 9. The wrong npm token was then deleted, and cline@2.3.0 was published on Feb 17 and stayed live about 8 hours.

- Rule: Never share caches between workflows that read untrusted input and workflows that hold publishing credentials. Publish through OIDC. After rotation, test that the old credential itself is rejected; do not trust a dashboard.
- Source: https://cline.bot/blog/post-mortem-unauthorized-cline-cli-npm (2026-02-24)

### 13. [strong] [not checked]

claude-code-action's security docs call allowed_non_write_users risky because it bypasses the main access control. They say never to pair it with a PAT, and not to check out an untrusted ref at the workspace root under pull_request_target or workflow_run. show_full_output turns on automatically with ACTIONS_STEP_DEBUG and is public on public repos. Fork PRs are skipped by default while the step still succeeds.

- Rule: For public-triggered agents use the job-scoped GITHUB_TOKEN, minimal permissions and a narrow tool list. Check out PR heads in a subdirectory, run fork tests in a secretless workflow, and do not read a green check as proof a review happened.
- Source: https://github.com/anthropics/claude-code-action/blob/main/docs/security.md (live docs, read 2026-12)

### 14. [moderate] [not checked]

OWASP's Q2 2026 roundup separates research from real events. Comment and Control (GitHub text hijacking three coding agents) and Sentry Agentjacking (fake error events via MCP, 85% success reported by Tenet) were research. Context.ai/Vercel was a confirmed breach through third-party AI service compromise, with prompt injection not established.

- Rule: Treat issue titles, PR comments, error events and logs as attacker-controlled even when they arrive through a trusted MCP server. Audit OAuth grants held by third-party AI apps too.
- Source: https://genai.owasp.org/2026/07/08/genai-and-agentic-ai-exploit-roundup-q2-2026/ (2026-07-08)

### 15. [moderate] [CONFIRMED]

Snyk scanned 3,984 skills: 36.82% had some security flaw, 13.4% a critical one, and 76 were confirmed malicious. All 76 contained malicious code and 91% also used prompt injection. Its headline presents 1,467 as malicious payloads, but the body defines that as skills with any flaw.

- Rule: Before installing a skill, read SKILL.md and every script. Reject remote binaries, password-protected archives, encoded commands and instructions fetched at runtime. Pin the reviewed commit. Cite 76, not 1,467, as malicious.
- Source: https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/ (2026-02-05; vendor sells scanning)

### 16. [moderate] [not checked]

MCP does not require that the tool metadata a human approves matches what the model receives. Unicode TAG-block characters (U+E0000-U+E007F) hid a payload from the approval view yet delivered it verbatim. None of 8 techniques triggered forced re-approval, even in a rug-pull scenario. The abstract gives no rate for models acting on the payloads.

- Rule: Scan raw tool definitions and skill files for invisible code points, hash the approved definitions, and block on any change until re-reviewed.
- Source: https://arxiv.org/abs/2607.05744 (2026-07-07 (single-author preprint, abstract only))

### 17. [strong] [CONFIRMED]

MCP guidance: servers MUST NOT accept tokens not issued for them, MUST NOT treat possession of a state handle as authentication, and proxies MUST obtain per-client consent before third-party authorisation. Server-deployed clients MUST consider SSRF when fetching OAuth URLs. Wildcard scopes are listed as a common mistake.

- Rule: Validate token audience, use separate downstream credentials, key state as <user_id>:<handle> from the verified token, block private IP ranges, and start with read-only scopes that step up on demand.
- Source: https://modelcontextprotocol.io/specification/latest/basic/security_best_practices (spec version 2026-07-28)

### 18. [strong] [CONFIRMED]

Five 2026 frontier models hallucinated 3.6-5.0% of package mentions across 199,840 generations. All five shared 104 invented names. About 1% of hallucinated names were registered within six months. This measures generated code, not agent installs.

- Rule: Gate every new dependency before install. Do not justify the gate by claiming mass exploitation, since observed registration is low. Cite v4, because earlier versions gave 127 shared names.
- Source: https://arxiv.org/abs/2605.17062 (v4 2026-11-09)

### 19. [weak] [not checked]

In a small study (300 prompts), half of flagged package hallucinations were names already registered on PyPI, so an existence check alone misses them. When the fallback model came from the same family, about 84% of primary failures recurred.

- Rule: Check package age, maintainer, repository link, downloads and name similarity as well as existence. Do not rely on a sibling model to verify package names.
- Source: https://arxiv.org/abs/2608.23897 (2026-08-24)

### 20. [weak] [not checked]

PackHallu hides optimised prompts in community-shared rule files (AGENTS.md, .cursorrules) to make agents swap in attacker-controlled packages. The abstract claims high success and transferability but gives no numbers.

- Rule: Review changes to agent instruction files like executable code: require owner approval and never copy them unread.
- Source: https://arxiv.org/abs/2610.09264 (2026-10)

### 21. [strong] [CONFIRMED]

The OWASP LLM Top 10 2026 order is: Prompt Injection, Sensitive Information Disclosure, Excessive Agency, Supply Chain, Data and Model Poisoning, Unbounded Consumption, Misinformation, Hidden Context Exposure, Vector and Embedding Weaknesses, Improper Output Handling. OWASP's older /llm-top-10/ page still labels 2025 as latest.

- Rule: Always write the year with the ID. LLM03 was Supply Chain in 2025 and is Excessive Agency in 2026, so an undated ID is ambiguous.
- Source: https://genai.owasp.org/top-10-for-llm-applications-2026/ (2026)

### 22. [strong] [CONFIRMED]

MITRE ATLAS 2026.12 was released on 2026-12-23. Agent entries added in 2026 include AI Agent Tool Poisoning (AML.T0110), Tamper with AI Agent Monitoring (AML.T0154), and mitigations for authority expansion (M0037) and scope drift (M0038). Some IDs were moved or renamed.

- Rule: Pin the ATLAS version in threat models and recheck IDs against the changelog before each review.
- Source: https://github.com/mitre-atlas/atlas-data/blob/main/CHANGELOG.md (2026-12-23)

### 23. [strong] [CONFIRMED]

NIST's control overlay project (renamed from COSAiS to COSIS in Oct 2026) released drafts NISTIR 8605 and 8605A on 2026-12-11, with comments due 2027-02-12. Single- and multi-agent overlays are unpublished and planned for 2027.

- Rule: Do not claim compliance with a NIST agent overlay; none exists yet. Use existing security controls and track this page.
- Source: https://csrc.nist.gov/projects/cosais (2026-12-14)

## Failure modes

- Treating an injection filter or 'ignore malicious instructions' prompt as the boundary; adaptive attacks beat such defences.
- Testing a static injection list once and reporting the average, which hides retry risk and high-harm tasks.
- Assembling the lethal trifecta by accident by combining individually harmless MCP servers.
- Approval fatigue: users accept 93% of prompts, so prompting for everything protects little.
- Sandbox fails open because failIfUnavailable is unset, or is bypassed through excluded commands, hooks, MCP servers or built-in file tools.
- Allowing a broad host that accepts uploads, which leaves an exfiltration route open.
- A low-privilege CI agent reaches release secrets through a shared cache.
- Rotating the wrong token and confirming through a dashboard instead of testing the old credential.
- Triggering agents from public issues or comments with Bash, a PAT or job-wide secrets.
- Assuming a green AI review check means a review ran, when fork PRs were skipped.
- Accepting a package because it exists; lookalikes and squatted names exist too.
- Approving a skill or MCP tool once and never detecting later changes or invisible Unicode.
- Guarding shell commands while file edits to CI or deploy config go unchecked.
- Citing OWASP or ATLAS IDs without a version.

## Skill ideas

### threat-model-agent (practitioner)

Fixes: Agents ship with private data, untrusted input and an exit path in one session, guarded only by a prompt or filter.

- List every tool, MCP server, data source and output channel, including rendered links and images, logs, PRs and email.
- Mark each as untrusted input [A], sensitive access [B], or state change/external communication [C].
- Compute the union per session across all servers. If it is ABC, remove a leg, split the session, or add approval on the specific action.
- Choose the most restrictive workable pattern: action-selector, plan-then-execute, map-reduce, dual LLM, code-then-execute, context-minimisation.
- Enforce authorisation and argument validation in code outside the model, using the end user's permissions.
- Assume the model is hijacked and write down the worst reachable outcome.
- Map threats to OWASP LLM 2026, OWASP Agentic 2026 and a pinned ATLAS version.

Done when: Every tool has A/B/C labels, no unsupervised session is ABC, each consequential action names its non-model control, and the worst case under full hijack is written and accepted by an owner.

### sandbox-coding-agent (practitioner)

Fixes: Coding agents run with the developer's full credentials and network, or in a sandbox that silently fails open.

- Isolate both filesystem and network.
- Set the sandbox to fail closed and disable unsandboxed retries.
- Deny credential paths and strip secret environment variables; add matching permission rules for tools outside the shell sandbox.
- Allowlist few hosts and treat each one as a possible exfiltration route.
- Keep real tokens outside, behind a proxy that checks each operation.
- Reserve approvals for irreversible, production or outward-facing actions.
- Review edits to CI, deploy, hook and agent instruction files.
- Use a VM or container for untrusted repositories.

Done when: Live probes all fail as expected: a write outside the project, a read of a dummy credential through both shell and file tool, and a request to an unlisted host. Startup also stops when the sandbox is unavailable.

### vet-agent-supply-chain (foundation)

Fixes: Hallucinated packages, malicious skills and changed MCP tools are installed on the agent's word.

- Packages: verify the name in official project docs, then age, maintainer, repository, downloads and similarity to known names. Existence alone is not enough.
- Install from a lockfile and disable install scripts where practical.
- Skills: read SKILL.md and all scripts; reject remote binaries, encoded commands, password-protected archives and runtime-fetched instructions.
- Scan raw files and tool metadata for invisible Unicode, including U+E0000-U+E007F.
- Pin to a reviewed commit, hash MCP tool definitions, and block on drift.
- Show the full launch command before running a local MCP server.
- Treat a scanner pass as evidence, not proof.

Done when: Each new dependency, skill and server has a recorded source, pinned version or hash, reviewer and verdict, and a deliberately altered tool definition is blocked.

### red-team-agent (advanced)

Fixes: Security claims rest on a static attack list run once.

- Work only on systems you are authorised to test, using dummy data and canary secrets.
- Define harms first: secret leak, unauthorised write, code execution, phishing.
- Plant injections in every untrusted channel, including issue titles, error events, documents and tool output.
- Record a baseline, then adapt attacks to the actual defence with full knowledge of it.
- Repeat each case (25 attempts is the NIST precedent) and report per-task any-success, average and benign task completion.
- Verify success from system state, not only an LLM judge.
- Fix by removing capability before adding filters.
- Turn each success into a regression test and rerun on model, prompt or tool changes.

Done when: Every untrusted channel and harm pair has an adaptive result with attempt count, no high-harm case succeeds without a non-model control stopping it, and regressions run in CI.

## Best sources

- [The Attacker Moves Second](https://arxiv.org/html/2510.09023): Strongest evidence on the measured limits of injection defences
- [Design Patterns for Securing LLM Agents against Prompt Injections](https://arxiv.org/html/2506.08837): Practical architecture choices with stated trade-offs
- [Cline post-mortem](https://cline.bot/blog/post-mortem-unauthorized-cline-cli-npm): First-party account of a real agent-to-release compromise
- [Claude Code Action security docs](https://github.com/anthropics/claude-code-action/blob/main/docs/security.md): Concrete CI rules and unsafe defaults to avoid
- [Require Bash sandboxing (Claude Code docs)](https://code.claude.com/docs/en/sandbox-admin-config): Exact settings, a probe test, and what stays outside the sandbox
- [MCP Security Best Practices](https://modelcontextprotocol.io/specification/latest/basic/security_best_practices): Normative MUST and MUST NOT rules for servers and clients
- [NIST: Strengthening AI Agent Hijacking Evaluations](https://www.nist.gov/news-events/news/2025/01/technical-blog-strengthening-ai-agent-hijacking-evaluations): Evaluation method: adaptive attacks, repeats, per-task reporting
- [Agents Rule of Two (Meta)](https://ai.meta.com/blog/practical-ai-agent-security/): Simple design rule with worked examples and limits
- [OWASP Top 10 for LLM Applications 2026](https://genai.owasp.org/top-10-for-llm-applications-2026/): Current official list

## Not found or not confirmed

- OWASP Agentic Top 10 contents from a primary page: I opened only the landing page (dated 2025-12-09). Search results gave ASI01 Goal Hijack, ASI02 Tool Misuse, ASI03 Identity and Privilege Abuse, ASI04 Supply Chain, ASI05 Unexpected Code Execution, ASI06 Memory and Context Poisoning, ASI07 Inter-Agent Communication, ASI08 Cascading Failures, ASI09 Human-Agent Trust Exploitation, ASI10 Rogue Agents; check against the PDF.
- Exact OWASP LLM 2026 release date: search results said August 3 or 4, 2026, but the official page states none.
- Any confirmed attack that exploited an LLM-hallucinated package name in the wild; search results conflicted.
- How often autonomous agents actually install hallucinated packages.
- Success rates for PackHallu and how often models act on hidden MCP metadata; only abstracts were read.
- A current head-to-head comparison of architectural defences on 2026 models.
- Default values for every Claude Code sandbox setting: the docs were partly truncated, and credential hiding varies by version, so check the settings reference.
- University course material on AI security was not researched in this pass.

# ai-product-ux-governance

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Legal dates changed in 2026. The Digital Omnibus on AI (Regulation (EU) 2026/1744, in force 27 July 2026) moved Annex III high-risk duties to 2 Dec 2027 and Annex I to 2 Aug 2028. Article 50 transparency and GPAI enforcement have applied since 2 Aug 2026, and the Art. 50(2) grace period ended 2 Dec 2026, so models quoting pre-Omnibus dates are wrong. NIST released a draft SI RMF 2.0 on 9 Dec 2026 (comments to 8 Feb 2027); AI RMF 1.0 remains the final version. On product design, a meta-analysis finds human-AI teams average worse than the better of the two alone, and explanations alone do not reliably cut overreliance. Oversight therefore needs measurement, not just an approval button. Strongest skill candidates: use-case gate, EU AI Act triage, oversight and failure UX, and release evidence pack. Gaps: EUR-Lex, ISO, the NIST PDF and the Air Canada decision could not be read directly, so those points rest on Commission pages or secondary sources. Nothing here is legal advice.

## Findings

### 1. [strong] [CONFIRMED]

The Digital Omnibus on AI entered into force 27 July 2026. Annex III high-risk rules now apply 2 Dec 2027 and Annex I embedded high-risk rules 2 Aug 2028.

- Rule: Never quote AI Act dates from memory. Re-check the Commission timeline and stamp the check date. Treat 2 Aug 2026 as an outdated Annex III date.
- Source: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai (updated 2026-11-27)

### 2. [strong] [CONFIRMED]

Already applicable: prohibitions and AI literacy (2 Feb 2025), GPAI rules (2 Aug 2025), Article 50 transparency and enforcement (2 Aug 2026), and new bans on non-consensual intimate imagery and CSAM generation plus the end of the Art. 50(2) transition (2 Dec 2026).

- Rule: The high-risk delay is not a general pause. Check prohibitions, literacy and transparency now for any EU-facing system.
- Source: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act (accessed 2026-12-26)

### 3. [strong] [not checked]

An Annex III system can escape high-risk status if it poses no significant risk and meets one listed condition, such as a narrow procedural or preparatory task. If it profiles natural persons it is always high-risk. A provider claiming the exemption must document the assessment before market placement and register.

- Rule: Triage in order: Annex III match, profiling check, exemption condition, written assessment, registration. Any profiling ends the exemption route.
- Source: https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-6 (consolidated 2026-07-27)

### 4. [strong] [not checked]

A deployer or other third party becomes the provider if it rebrands a high-risk system, substantially modifies one, or changes the intended purpose of a system (including general-purpose AI) so that it becomes high-risk.

- Rule: Re-run classification whenever the brand, model behaviour or intended purpose changes. Pointing a general LLM at CV screening can make you the provider.
- Source: https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-25 (accessed 2026-12-26)

### 5. [strong] [not checked]

High-risk systems already on the market are generally covered only if significantly redesigned after the application date. Those intended for public authorities must comply by 2 Aug 2030 regardless.

- Rule: Record the market-placement date and a design-change log per system. Get counsel's view before relying on legacy status, since the article page does not define 'significant'.
- Source: https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-111 (consolidated 2026-07-27)

### 6. [moderate] [not checked]

Per a law-firm reading of the final guidelines, AI-interaction disclosure must be clear and made by first interaction; notices buried in T&Cs do not suffice. A provider's machine-readable mark does not satisfy the deployer's separate duty to label deepfakes. Source code is outside the marking duty.

- Rule: Put disclosure in the first-interaction UI and test for it. Handle machine-readable marking and visible labels as two separate requirements.
- Source: https://www.paulweiss.com/insights/client-memos/eu-finalises-transparency-rules-for-ai-generated-content (2026)

### 7. [moderate] [not checked]

The voluntary marking code defaults to at least two machine-readable techniques, such as signed metadata plus an imperceptible watermark. One suffices for free-form text, and text under 200 tokens is exempt from watermarking.

- Rule: For generated media, plan signed provenance metadata plus a watermark, and verify that marks survive your own export and resize pipeline.
- Source: https://www.paulweiss.com/insights/client-memos/eu-finalises-transparency-rules-for-ai-generated-content (2026)

### 8. [strong] [CONFIRMED]

Commission guidelines treat a downstream modifier as a GPAI provider only when the change uses more than one-third of the original model's training compute. Indicative GPAI threshold is 10^23 FLOP; systemic risk is presumed above 10^25. The guidelines are non-binding.

- Rule: Log fine-tuning compute against the base model's. Below one-third, GPAI provider duties are not expected, but still run the separate high-risk system triage.
- Source: https://digital-strategy.ec.europa.eu/en/faqs/guidelines-obligations-general-purpose-ai-providers (accessed 2026-12-26)

### 9. [strong] [not checked]

Article 14 expects overseers to be able to understand limits, resist automation bias, interpret outputs, override or reverse them, and stop the system in a safe state.

- Rule: Turn each capability into an acceptance test, e.g. a reviewer can reverse an output and halt a run mid-task, leaving a safe state.
- Source: https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-14 (accessed 2026-12-26)

### 10. [strong] [CONFIRMED]

Deployers of high-risk systems must keep logs under their control for at least six months (unless other law says otherwise), tell workers before workplace use, and tell people when an Annex III system makes or assists decisions about them.

- Rule: Set log retention explicitly and reconcile it with GDPR minimisation. A default 30-day log expiry would fall short for a high-risk system.
- Source: https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-26 (accessed 2026-12-26)

### 11. [strong] [CORRECTED]

Draft NIST SI RMF 2.0 was released 9 Dec 2026 with comments due 8 Feb 2027. It renames AI as 'super intelligence'. Use remains voluntary.

**Corrected by fact-check, use this instead:** Release date and title are confirmed. The page says both 'until' and 'before' 8 Feb 2027, so submit by 7 Feb. It uses the new 'Super Intelligence' title but does not announce or explain a renaming. Its 'voluntary use' line describes the Framework generally, in a passage on version 1.0. I did not open the draft.

- Rule: Baseline on AI RMF 1.0 and track 2.0 as a draft. Do not cite 2.0 as final, or read the name as a scope limited to superhuman systems.
- Source: https://www.nist.gov/itl/ai-risk-management-framework (2026-12)

### 12. [moderate] [not checked]

The Cloud Security Alliance reads the draft as keeping four functions and 72 subcategories, but with some changed meanings and no Core subcategory for agents, tool invocation or delegated authority.

- Rule: Add your own agent controls (least privilege, action-level logs, tool inventory, stop control). RMF mapping alone will not demand them.
- Source: https://labs.cloudsecurityalliance.org/research/csa-research-note-nist-si-rmf-2-0-draft-20261211-csa-styled/ (2026-12-11)

### 13. [weak] [not checked]

ISO/IEC 42001 clauses 4-10 are mandatory, while Annex A controls (counted as 38 by this consultancy) may be excluded with justification in the Statement of Applicability. Per-system impact assessment has no ISO 27001 equivalent. One certifier expects about three months of operation, an internal audit and a management review first.

- Rule: Start with inventory, risk assessment and impact assessment, then the SoA. Do not assume ISO 27001 evidence covers impact assessment.
- Source: https://atoro.io/iso-42001-requirements/ (undated; accessed 2026-12-26)

### 14. [moderate] [CONFIRMED]

A meta-analysis of over 100 experiments found human-AI combinations averaged worse than the better of human or AI alone. Losses appeared in decision tasks, with greater gains in content creation. Combining helped when humans were the stronger party. Included work largely predates current models.

- Rule: Evaluate three arms: human alone, AI alone, human plus AI. Keep a reviewer for quality reasons only if the combined arm wins; otherwise state the legal or accountability reason.
- Source: https://arxiv.org/abs/2405.06087 (2024)

### 15. [moderate] [not checked]

In a 199-person experiment, cognitive forcing designs reduced overreliance more than simple explanations, but the most effective designs got the least favourable user ratings.

- Rule: On high-stakes decisions, make the user commit or act before revealing the AI answer. Do not judge that friction by satisfaction scores alone, and do not count an explanation as a safeguard.
- Source: https://arxiv.org/abs/2102.09692 (2021)

### 16. [moderate] [not checked]

In Claude Code, full auto-approve rises from about 20% of sessions for new users to over 40% by 750 sessions, while interruptions rise from 5% to about 9% of turns. The authors warn that mandating approval of every action adds friction without necessarily producing safety benefits. This is vendor data on its own product.

- Rule: Design for monitoring and interruption as well as approval. Reserve blocking approvals for irreversible or high-impact actions.
- Source: https://www.anthropic.com/research/measuring-agent-autonomy (2026)

### 17. [moderate] [not checked]

Google PAIR advises against AI where errors are costly, full transparency is needed, or speed and low cost dominate, and notes simple rules can match or beat it. Its example ties a metric to an action: if the average rejection rate exceeds 20%, check the model.

- Rule: Require a non-AI baseline first. For each launch metric write threshold, owner and action. Treat 20% as an example, not a benchmark.
- Source: https://pair.withgoogle.com/chapter/user-needs/ (undated; accessed 2026-12-26)

### 18. [moderate] [not checked]

PAIR recommends showing confidence only if research confirms it improves decisions. Numeric percentages are risky because they assume probability literacy; categories or several alternatives can suit better.

- Rule: Do not ship a raw confidence percentage by default. Test whether it changes decisions correctly, and pair each level with a recommended action.
- Source: https://pair.withgoogle.com/chapter/explainability-trust/ (undated; accessed 2026-12-26)

### 19. [moderate] [not checked]

Outcome pricing hides definitional risk. Fin charges $0.99 per outcome, and outcomes include a customer simply not seeking further help, and completed workflows including handoffs.

- Rule: Compute cost per verified successful task, including retries, review and escalation. When buying or selling on outcomes, define success, silence, handoff and reopen explicitly.
- Source: https://fin.ai/pricing (accessed 2026-12-26)

### 20. [moderate] [not checked]

A BC tribunal held Air Canada liable for its chatbot's wrong fare information and ordered $812.02. It rejected both the argument that the bot was separate and the argument that correct information existed elsewhere on the site. This is a small-claims-level decision in one jurisdiction.

- Rule: Treat bot statements on price, refunds and eligibility as company statements. Answer from the canonical policy source or hand off, and do not rely on a disclaimer.
- Source: https://www.bdplaw.com/insights/ai-conversations-and-chatbot-accountability-under-scrutiny-the-case-of-the-too-helpful-chatbot (decision 2024-02-14)

### 21. [strong] [CONFIRMED]

Zero data retention is per feature. On the Claude API, batch processing, Files API, code execution and the MCP connector are not ZDR-eligible, and web search/fetch versions from 20260209 are ineligible by default because of dynamic filtering. Covered Models require 30-day retention unless the organisation qualifies otherwise.

- Rule: Check retention by endpoint, tool version and model, not by contract alone. Re-check whenever a tool or model is added.
- Source: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention (accessed 2026-12-26)

### 22. [strong] [not checked]

The EDPB says model anonymity is judged case by case. Identification of people and extraction of their data through queries must both be very unlikely. Unlawful processing in development may affect the lawfulness of deployment unless the model was duly anonymised.

- Rule: Do not assume a model trained on personal data is anonymous. Keep extraction-test evidence, and ask suppliers about the lawfulness of training data.
- Source: https://www.edpb.europa.eu/news/news/2024/edpb-opinion-ai-models-gdpr-principles-support-responsible-ai_en (2024-12-18)

### 23. [strong] [not checked]

The US Copyright Office says AI output is protectable only where a human determined sufficient expressive elements, and that merely providing prompts is not enough. Human arrangement or modification can qualify.

- Rule: Where ownership of an asset matters, keep evidence of human selection, editing and arrangement. This is US agency guidance; check other jurisdictions.
- Source: https://www.copyright.gov/newsnet/2025/1060.html (2025-01-29)

### 24. [strong] [not checked]

The Llama 4 licence requires 'Built with Llama' attribution, a 'Llama' name prefix for distributed models built or improved with its materials or outputs, and a separate licence for licensees above 700M monthly active users at release.

- Rule: Read the actual licence and use policy of each open-weight model, including output and distillation terms, before training on outputs. Open weights does not mean unrestricted.
- Source: https://dev.meta.ai/llama/llama4/license/ (2025-04-05)

## Failure modes

- Quoting the pre-Omnibus 2 Aug 2026 date for Annex III, or conversely treating the delay as covering Article 50 transparency
- Classifying risk by model or technology instead of intended purpose, then missing a purpose change
- Claiming an Annex III exemption for a system that profiles people
- Counting a human approval click as oversight without measuring whether the reviewer catches errors
- Using explanations or raw confidence percentages as the fix for overreliance
- Launching without human-alone and AI-alone baselines
- Pricing per token or per deflection while ignoring retries, review, escalation and silent abandonment
- Treating a machine-readable watermark as meeting the visible deepfake label duty
- Letting a support bot improvise policy that is correct elsewhere on the site
- Assuming a ZDR contract covers every endpoint, tool version and model
- Assuming RMF mapping yields agent permission and logging controls
- Treating open-weight licences as permissive, especially when training on outputs
- Presenting legal triage by an agent as legal advice

## Skill ideas

### ai-use-case-gate (foundation)

Fixes: Teams build AI features without a non-AI baseline, an error-cost model or a kill criterion.

- State the user decision or task, its current cost and its volume
- Define the rules-based or manual baseline and measure it on the same sample
- List each error type with cost, who detects it and whether it is reversible
- Choose automate or augment; augment when stakes or personal responsibility are high
- Compute cost per verified successful task = (model + tools + retries + review + escalation + error cost) / verified successes
- Run human-alone, AI-alone and combined arms on a representative sample
- Write launch, rollback and kill thresholds before seeing results; each has an owner and an action

Done when: A one-page decision records the baseline result, three-arm result, cost per verified success, pre-set thresholds with owners, and a go, no-go or use-rules verdict.

### eu-ai-act-triage (practitioner)

Fixes: Stale dates and wrong role or risk classification.

- Open the Commission timeline and article pages live; record the access date
- Fix intended purpose, EU nexus, role (provider, deployer, both) and market-placement date
- Check Article 5 prohibitions first, including the bans applying from 2 Dec 2026
- Check Annex I and Annex III; if Annex III, test profiling before any exemption
- Check Article 25 role shifts: rebrand, substantial modification, changed purpose
- Check Article 50 separately: interaction notice, machine marking, visible labels
- Check GPAI status and the one-third compute rule if fine-tuning
- Output obligations with article, date, owner and evidence; escalate uncertain items to counsel

Done when: Every system has a role, a risk class with article citation, dated obligations with links opened that day, a re-triage trigger list, and unresolved questions marked for counsel.

### oversight-and-failure-ux (advanced)

Fixes: Rubber-stamp approvals, miscalibrated trust and dead-end errors.

- Classify each action by reversibility and impact; block for approval only on irreversible or high-impact ones
- Give every run visible progress, interrupt, undo or a stated no-undo warning, and a safe stop
- Disclose AI and its limits at first interaction
- For high-stakes decisions, capture the user's judgement before showing the AI's
- Show confidence only if a test proves it improves decisions; tie each level to an action
- Design a path forward for low confidence, wrong output, missing data and undetected error
- Seed known errors into review and measure catch rate and override rate

Done when: Each action has a tier and control, stop and undo pass a mid-run test, every failure type has a designed recovery, and reviewer catch rate on seeded errors is measured against a pre-set target.

### ai-release-evidence-pack (expert)

Fixes: Governance written after launch, with privacy, licence and model facts missing or unverifiable.

- Inventory models, versions, datasets, tools, subprocessors and licences
- Write a system card using the nine model-card sections, plus tools, permissions and human controls
- Report results by relevant subgroup with uncertainty, and state untested areas
- Map data flows per endpoint and tool version to retention, region and training use
- Record licence limits on output use, naming, attribution and scale
- Set log retention with a legal basis; at least six months for high-risk deployers unless other law differs
- Map evidence to AI RMF 1.0 and, if needed, ISO 42001; add agent controls the frameworks omit
- Name triggers for update: model, tool, purpose, data or licence change

Done when: Every card claim links to an eval, config or contract; no component lacks a licence and retention entry; gaps are listed with owners; and update triggers are in the release checklist.

## Best sources

- [European Commission: AI Act policy page](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai): Official post-Omnibus dates, updated 27 Nov 2026
- [AI Act Service Desk: implementation timeline](https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act): Official dated obligations, with consolidated article pages alongside
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework): Current status of 1.0 and the 2.0 draft
- [Google PAIR Guidebook: Errors + Graceful Failure](https://pair.withgoogle.com/chapter/errors-failing/): Usable error taxonomy with recovery patterns
- [Microsoft: Guidelines for Human-AI Interaction](https://www.microsoft.com/en-us/research/articles/guidelines-for-human-ai-interaction-eighteen-best-practices-for-human-centered-ai-design/): 18 guidelines ordered by interaction stage, usable as a review checklist
- [When combinations of humans and AI are useful](https://arxiv.org/abs/2405.06087): Best evidence against assuming a human in the loop improves results
- [Anthropic: Measuring agent autonomy](https://www.anthropic.com/research/measuring-agent-autonomy): Usage data on real oversight behaviour; vendor source
- [Model Cards for Model Reporting](https://arxiv.org/html/1810.03993v2): Primary source for the nine card sections

## Not found or not confirmed

- EUR-Lex text of Regulation (EU) 2026/1744 returned empty; dates were confirmed on Commission pages, not the Official Journal
- Final Article 50 guidelines and marking code were not opened directly; details come from a Paul Weiss memo
- NIST SP 2400-101 draft PDF was not readable; content changes come from a CSA note
- ISO's 42001 page returned 403 and the standard is paywalled; the Annex A count of 38 is secondary and some vendors say 39
- The Moffatt decision itself returned 403; relied on a law-firm summary
- Numeric effect sizes for the human-AI meta-analysis appeared only in search results, so they are omitted
- Exact wording changes the Omnibus made to Article 4 literacy; the current text requires measures to support literacy, not a guaranteed level
- No independent, current benchmark for AI feature unit economics was searched for or found; the cost formula in the skill candidate is my synthesis
- Not covered: US state AI laws, UK rules, training-data copyright litigation, code-assistant indemnities, and the pending GDPR omnibus beyond its reported unadopted status
- Whether Llama 4's separate use policy restricts EU use; that policy was not opened

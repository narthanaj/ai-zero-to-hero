# Governance for a release

This is engineering triage, not legal advice. Collect facts, cite the article, and mark every legal conclusion **for counsel**. Never tell the user a system "is compliant".

Do only the sections the change touches. Results go in the release record as the evidence pack below. Triage at step 1; add eval results and oversight tests as steps 3 and 4 produce them, and finish the pack before any live traffic.

- [Oversight](#oversight)
- [Privacy and retention](#privacy-and-retention)
- [Licences and ownership](#licences-and-ownership)
- [EU AI Act triage](#eu-ai-act-triage)
- [Evidence pack](#evidence-pack)

## Oversight

An approval button is not oversight until someone shows that reviewers catch errors.

- Tier actions by reversibility and impact. Block for approval on irreversible or high-impact ones; monitor and allow interruption for the rest.
- **Test the reviewer**: seed known errors into the review queue and measure the catch rate against a target set earlier. Get the user's agreement first, and keep seeded items from reaching customers.
- Link the result showing that the reviewer adds value, or the stated legal or accountability reason for keeping one. If neither exists, call `choose-approach`, whose use-case economics owns that test.
- For high-stakes decisions, record the person's judgement before showing the AI's. Expect lower satisfaction scores. An explanation alone is not a safeguard.
- Show a confidence level only if a test proves it improves decisions, and tie each level to an action.
- Prove by test that a reviewer can reverse an output and stop a run midway in a safe state.
- Answer on price, refunds and eligibility from the canonical policy, or hand off. A Canadian tribunal held an airline liable for its chatbot's wrong answer.

## Privacy and retention

- List each data flow: endpoint, model, tool version, vendor, region, retention, training use. A new model or tool can change any of them.
- A zero-retention contract does not settle it. Eligibility varies by feature, tool version and model.
- Include traces, eval sets, shadow copies and caches. They can hold user data too. Capture prompt content in telemetry only by deliberate choice, redacted, with access control and expiry.
- Check that deletion requests reach vector indexes, traces and eval sets (judgement).
- Do not assume that a model trained on personal data is anonymous. The EDPB asks for a case-by-case assessment; keep extraction-test evidence.

## Licences and ownership

- Read the actual licence and use policy of each open-weight model. Record limits on attribution, naming, scale, and use of outputs to train other models. The Llama 4 licence, for example, puts a naming duty on distributed models improved with its outputs.
- Record licences for datasets, embedding models and rerankers as well (judgement).
- Where ownership of an output matters, keep evidence of human selection and editing. US guidance says prompts alone are not enough; check other countries.

## EU AI Act triage

Dates changed in 2026, so remembered dates are probably wrong. Open the live sources in [current-facts.md](current-facts.md) and note the access date. Classify by **intended purpose**, not by model or technology.

1. **Scope**: intended purpose, EU link, market-placement date, and role: provider, deployer or both.
2. **Prohibited practices** (Article 5). A possible match stops the release until counsel clears it.
3. **High risk** (Article 6): AI in a regulated product under Annex I, or a use listed in Annex III. Open Annex III and compare.
   - An Annex III system that profiles people is always high risk.
   - Otherwise an exemption may apply, for example for a narrow procedural or preparatory task. The provider documents the assessment before market placement, and registers.
4. **Role change** (Article 25): rebranding or substantially modifying a high-risk system, or giving a general model a high-risk purpose, can make you its provider. Pointing a general LLM at CV screening is an example.
5. **Transparency** (Article 50), checked separately because it applies even when a system is not high risk. Exceptions exist, so read the article:
   - Provider: people are told they are dealing with an AI, unless obvious, and synthetic output is machine-readably marked.
   - Deployer: deepfakes, and some AI text on matters of public interest, are disclosed. The provider's machine-readable mark does not meet this duty.
   - Tell people by the first interaction or exposure, in the interface rather than the terms.
6. **General-purpose model duties**: if you fine-tune, log training compute against the base model's. Non-binding Commission guidance treats a modifier as a provider only above one third of it.
7. **High-risk deployer duties** (Article 26): competent overseers, logs kept at least six months unless other law differs, notice to workers before use, and notice to people subject to decisions. A 30-day log expiry would fall short.

The high-risk delay does not delay prohibitions, AI literacy or transparency. Redo the triage when purpose, brand or model behaviour changes. Other jurisdictions, including US states and the UK, are not covered here; list them for counsel.

## Evidence pack

Every claim links to an eval, config, contract or live source. Write "unknown" with an owner rather than filling a gap.

```
System: intended purpose, users, out-of-scope uses, release ID
Components: model, dataset, tool, vendor -> version, licence, retention, region
Results: by relevant subgroup, with uncertainty; untested areas
Oversight: action tiers, seeded-error catch rate, stop and undo test
Agent controls: permissions, tool inventory, action logs, stop control
Law: role, risk class, article, applies from, source opened on, FOR COUNSEL items
Residual risks: each with who accepted it
Redo when: model, tool, purpose, data, licence or law changes
```

If the organisation uses a framework, map this pack to NIST AI RMF 1.0 or ISO/IEC 42001. Keep the agent controls regardless, since a framework mapping may not ask for them.

**Done when** each touched section is filled or marked not applicable with a reason, every gap has an owner, and a named person has decided whether open counsel items block the release.

## Sources

- https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-6 (also article-14, article-25, article-26, article-50)
- https://digital-strategy.ec.europa.eu/en/faqs/guidelines-obligations-general-purpose-ai-providers
- https://www.paulweiss.com/insights/client-memos/eu-finalises-transparency-rules-for-ai-generated-content
- https://arxiv.org/abs/2102.09692
- https://www.anthropic.com/research/measuring-agent-autonomy
- https://pair.withgoogle.com/chapter/explainability-trust/
- https://www.bdplaw.com/insights/ai-conversations-and-chatbot-accountability-under-scrutiny-the-case-of-the-too-helpful-chatbot
- https://platform.claude.com/docs/en/manage-claude/api-and-data-retention
- https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md
- https://www.edpb.europa.eu/news/news/2024/edpb-opinion-ai-models-gdpr-principles-support-responsible-ai_en
- https://www.copyright.gov/newsnet/2025/1060.html
- https://dev.meta.ai/llama/llama4/license/
- https://labs.cloudsecurityalliance.org/research/csa-research-note-nist-si-rmf-2-0-draft-20261211-csa-styled/

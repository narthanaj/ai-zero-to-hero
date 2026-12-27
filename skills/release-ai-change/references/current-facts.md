# Current facts

Open the source live before a decision depends on a row, and record the date you opened it.

**The EU AI Act, high-risk and NIST rows are not legal advice.** They come from Commission and NIST pages, not the Official Journal. Whether and how a rule applies to this system is a question for qualified counsel.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| EU AI Act, since 2025-02-02 | Prohibited practices and AI literacy | https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act | 2026-12-27 | 2027-03-27 |
| EU AI Act, since 2025-08-02 | General-purpose model provider duties; models on the market before then have until 2027-08-02 | https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-111 | 2026-12-27 | 2027-03-27 |
| EU AI Act, since 2026-08-02 | Article 50 transparency; enforcement for general-purpose models, prohibitions, transparency and literacy | https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act | 2026-12-27 | 2027-03-27 |
| EU AI Act, since 2026-12-02 | Bans on generating non-consensual sexual deepfakes and child sexual abuse material; Article 50(2) marking now also covers systems marketed before 2026-08-02 | https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act | 2026-12-27 | 2027-03-27 |
| EU AI Act, from 2027-12-02 | Annex III high-risk rules. The Digital Omnibus replaced the older date, 2026-08-02 | https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act | 2026-12-27 | 2027-03-27 |
| EU AI Act, from 2028-08-02 | High-risk rules for AI in Annex I regulated products | https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act | 2026-12-27 | 2027-03-27 |
| High-risk systems already on the market | Generally covered only after a significant design change; those intended for public authorities by 2030-08-02 regardless | https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-111 | 2026-12-27 | 2027-03-27 |
| NIST AI RMF | 1.0 is the final version. A 2.0 draft (titled SI RMF) takes comments until early 2027-02; do not cite it as final | https://www.nist.gov/itl/ai-risk-management-framework | 2026-12-26 | 2027-02-15 |
| Anthropic retirement notice | At least 60 days for public models; retired IDs return 404 on the Claude API. Bedrock and Google-managed Claude set their own dates | https://platform.claude.com/docs/en/about-claude/model-deprecations | 2026-12-27 | 2027-03-27 |
| Claude Opus 4.5 | Retires 2027-01-22 on Anthropic-operated platforms | https://platform.claude.com/docs/en/about-claude/model-deprecations | 2026-12-27 | 2027-01-15 |
| Claude Sonnet 4.5 | Retired 2026-11-30 on Anthropic-operated platforms | https://platform.claude.com/docs/en/about-claude/model-deprecations | 2026-12-27 | 2027-03-27 |
| OpenAI retirement notice | 6 months for general models, 3 for specialised variants, about 2 weeks for previews. Exceptions exist, so check the exact ID | https://developers.openai.com/api/docs/deprecations | 2026-12-27 | 2027-03-27 |
| `gpt-4o`, `gpt-4.1` and their mini versions | Shut down 2027-01-14 | https://developers.openai.com/api/docs/deprecations | 2026-12-27 | 2027-01-07 |
| OpenAI reusable prompts and hosted Evals | Listed as shut down 2026-11-30. Keep prompts and evals in your own repo | https://developers.openai.com/api/docs/deprecations | 2026-12-27 | 2027-03-27 |
| Moving to Claude Opus 5.6: effort | Default falls from high to medium from Opus 5, 4.8, 4.7, 4.6, 4.5 and Sonnet 5, 5.5. Set it explicitly | https://platform.claude.com/docs/en/models/opus-5-6/migration-guide | 2026-12-27 | 2027-03-27 |
| Moving to Claude Opus 5.6: tokens | Same text can take up to about 35% more tokens than on Opus 4.6 and earlier | https://platform.claude.com/docs/en/models/opus-5-6/migration-guide | 2026-12-27 | 2027-03-27 |
| Moving to Claude Opus 5.6: requests | Sampling parameters and prefill are rejected; disabled thinking returns 400 from many source models; new stop reason `schema_enforcement_failed` | https://platform.claude.com/docs/en/models/opus-5-6/migration-guide | 2026-12-27 | 2027-03-27 |
| Moving to Claude Opus 5.6: rollback | Its reasoning does not carry over to any other model, including on rollback or fallback | https://platform.claude.com/docs/en/models/opus-5-6/migration-guide | 2026-12-27 | 2027-03-27 |
| Claude API zero data retention | Not eligible: batches, Files API, code execution, MCP connector. Web search and fetch from version 20260209 are ineligible by default. Covered Models need 30-day retention unless the organisation qualifies | https://platform.claude.com/docs/en/manage-claude/api-and-data-retention | 2026-12-27 | 2027-03-27 |

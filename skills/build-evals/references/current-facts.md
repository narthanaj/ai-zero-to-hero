# Current facts

Open the source live before a decision depends on a row.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| OpenAI hosted Evals API and dashboard | Announced shutdown 2026-11-30; whether it took effect was not confirmed. When moving, replay saved outputs and require identical per-case verdicts, known failures included | https://developers.openai.com/cookbook/examples/evaluation/moving-from-openai-evals-to-promptfoo | 2026-12-26 | 2027-01-31 |
| SWE-bench Verified | OpenAI stopped reporting it (2026-02) | https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/ | 2026-12-26 | 2027-03-31 |
| SWE-bench Pro | OpenAI withdrew its recommendation (2026-07) | https://openai.com/index/separating-signal-from-noise-coding-evaluations/ | 2026-12-26 | 2027-03-31 |
| Harbor verifier isolation | A hand-written `task.toml` with no verifier setting grades in the agent's environment. Set `environment_mode = "separate"`, and put the `artifacts` list above all section headers | https://docs.harborframework.com/tasks/verifier | 2026-12-26 | 2027-03-31 |

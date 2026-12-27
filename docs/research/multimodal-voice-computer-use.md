# multimodal-voice-computer-use

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Advice: build ONE skill (multimodal-build-and-eval), a short router with a reference file each for documents, vision, voice, generation and computer use. Put page-injection defence and action gates in the pack's agent-security skill, and multimodal retrieval in its RAG skill. Provider limits and leaderboards date quickly, so keep them in dated references.

Common rule: a good component score (OCR score, WER, tool-call F1, OSWorld %) does not show that the task succeeded. Evaluate the end state or field on your own inputs, repeat trials, and route on calibrated evidence rather than model-stated confidence.

Strongest non-obvious items: silent image resizing shifts coordinates; provider structured-output modes can lower extraction validity on complex schemas; cascades lose task completion under accents while speech-to-speech showed more policy violations; instruction-only injection defence failed 7 of 10 attacks in one small study; no single observation format wins for browser agents.

Evidence limits: most 2026 results are arXiv preprints, several by vendors testing their own products. Some were read only as abstracts or truncated pages, through a summarising fetch tool. The Claude Vision and PDF pages were not read in full: auto mode blocked reading the saved copy of the Vision page. EU and US legal points need counsel.

## Findings

### 1. [strong] [CONFIRMED]

Claude resizes any image that exceeds EITHER the edge limit OR the visual-token budget, and returns coordinates in the resized pixel space. Cost is ceil(w/28) x ceil(h/28) tokens. Limits: standard tier 1,568 px and 1,568 tokens; high-resolution tier 2,576 px and 4,784 tokens. A 1920x1080 image becomes 1456x819 on the standard tier, not 1568x882. An A4 scan of 1075x1520 is resized to 924x1307 although both sides are under 1,568 px.

Fact-check note: Docs match on both limits, the token formula, 1456x819 and 924x1307. oversized_image 'error' returns a 400; the default is 'downsize'. The A4 resize applies to the standard tier only: a high-resolution-tier model does not resize that scan.

- Rule: Compute the resized size with the documented helper, resize before upload, ask for absolute pixel coordinates (not 0-1000 normalised), and set transformations.oversized_image to 'error' so drift fails loudly. For boxes on PDFs, rasterise pages yourself: server-side PDF raster size is not under your control. Crop fine targets and add the crop offset back.
- Source: https://platform.claude.com/docs/en/build-with-claude/vision-coordinates (undated live docs, read 2026-12-26)

### 2. [strong] [CONFIRMED]

OpenAI bills most current vision models per 32x32 patch with a multiplier (1.2 for the gpt-5.4 to gpt-6-astra families listed). 'high' caps at 2,500 patches; 'original' is the level suited to OCR, small objects and computer use. 'low' is not always cheaper than 'high'. Documented weaknesses: approximate counts, precise localisation, rotated images, small text, graphs distinguished by colour or line style, non-Latin text.

Fact-check note: 32px patches, 1.2 multiplier for gpt-5.4 through gpt-6-astra, 2,500-patch 'high' cap, and the limitations all match. 'low' can cost more on gpt-5.4 (6,144 vs 2,500 patches). gpt-5.1, gpt-4.1 and gpt-4o are tile-based. That 'original' suits OCR and computer use was not separately checked.

- Rule: Set detail explicitly per task instead of relying on auto, whose meaning varies by model. Calculate cost per image from its dimensions. Do not ship counting, localisation or chart reading without a task-specific eval.
- Source: https://developers.openai.com/api/docs/guides/images-vision (undated live docs, read 2026-12-26)

### 3. [moderate] [not checked]

On the OmniDocBench v1.6 leaderboard, specialised VLMs of about 1B parameters lead (Uzhi-OCR Luma 3.1, 0.85B: 97.52), ahead of general VLMs (Gemini 3 Pro 92.91) and pipeline tools (MinerU-Pipeline 86.47, Marker 78.44). In an older component test, rotation cut table scores drastically (RapidTable 83.7 to 25.2), far more than merged cells (85.4 to 77.1).

- Rule: For bulk page-to-Markdown, shortlist a small specialised document VLM before a frontier VLM, then test on your own pages. Detect and correct page and table rotation before parsing. Compare scores only within one benchmark version. The rotation figures are for older models, so re-measure.
- Source: https://github.com/opendatalab/OmniDocBench (2026-12-17 (last update seen))

### 4. [moderate] [CONFIRMED]

On 35 PDFs and 12,867 evaluatable fields, six frontier models of the time produced valid JSON in 51% of runs and passed 4.6% of field evaluations. Accuracy was 72.9% if only valid outputs were counted. A 369-field schema produced no valid output in 42 attempts. Provider structured-output modes lowered aggregate validity to 37%, though some model and document combinations improved.

Fact-check note: Paper: 35 PDFs, 12,867 fields, six models, 107/210 valid (51%), 844/18,516 passed (4.6%), 72.9% on valid outputs (authors call this a biased sample), 0% valid on the 369-field schema (7 documents x 6 models = 42), 77/210 (37%) in structured mode. The 'some combinations improved' clause was not checked.

- Rule: Keep invalid outputs in the denominator. Split wide schemas or high-volume outputs into sections or row batches, then merge. A/B-test native structured output against prompt-plus-validator on your real schema. Give each field its own metric (exact, numeric tolerance, semantic, array alignment), and score omission separately from hallucination.
- Source: https://arxiv.org/html/2602.12247v2 (2026-02)

### 5. [moderate] [not checked]

On 1,777-form benchmark VAREX, layout-preserving text beat plain text by about 3-18 points, and text plus image was best for most models. Cutting images from 200 to 50 DPI cost GPT-4o 29 points and Qwen3-VL 8B about 40, but Gemini 2.5 Pro only 1.7. Some small models echoed the schema instead of filling it, mostly when it used $defs; inlining raised Qwen3-VL 2B from 27.4% to 91.8% on that subset.

- Rule: For born-digital PDFs, send layout-preserving text plus the page image. Run a DPI sweep before reducing resolution to save cost. Inline $defs for small models, and check for schema echo before blaming vision. Scope is clean, single-page English US forms with synthetic values, so do not extrapolate to scans or handwriting.
- Source: https://arxiv.org/html/2603.15118v1 (2026-03)

### 6. [moderate] [not checked]

On 100 deliberately hard synthetic PDFs, the best of 18 systems produced a fully correct extraction for 61% of documents, despite a value F1 of 93.1. Best grounding F1 was 72.2. Omission was a major failure: one agent returned 91 of 1,277 rows. All authors work for a vendor whose product is ranked.

- Rule: Report both field F1 and percentage of documents with zero errors: the second determines how much review you need. Add reconciliation checks (row counts, totals, page coverage) to catch silent omission. Ask explicitly for page and box evidence, and score it separately.
- Source: https://arxiv.org/html/2611.33791v1 (2026-11)

### 7. [moderate] [not checked]

One study reports that token logprobs, verbalised confidence and self-consistency all collapse towards 'all positive' at practical thresholds for field extraction. A classifier over two-pass disagreement plus OCR, image-quality and layout signals reached ROC AUC 0.928 on DocILE, with 99.1% accuracy at 80% coverage. Read from the abstract only; single author.

- Rule: Do not route to human review on the model's stated confidence. Train or calibrate a per-field error predictor on labelled data, using independent-pass disagreement, value-found-in-OCR and business-rule checks. Choose the threshold from a risk-coverage curve for each field's error cost.
- Source: https://arxiv.org/abs/2606.24420 (2026-06)

### 8. [moderate] [not checked]

Exact visual counting remains unreliable. On a procedural 3D benchmark, humans reached 93.3% on per-colour counting and the best of 16 VLMs (4 frontier) 7.2%. Reasoning, scale and visual cues helped with individual judgements, but none made exact answers reliable. Some apparent successes persisted with the image removed.

- Rule: Never let a VLM's number be the system of record for counts. Use detection or segmentation and count in code, or require review. Include an image-removed ablation in any vision eval to detect answers that need no visual evidence. The task is adversarially hard, so measure your own scenes.
- Source: https://arxiv.org/abs/2610.39639 (2026-10)

### 9. [moderate] [not checked]

Specialised detectors remain the better choice for fixed-class, high-volume detection. RF-DETR (2x-large) reports +1.2 AP over GroundingDINO (tiny) on Roboflow100-VL while running 20x as fast. The Roboflow100-VL paper reports under 2% zero-shot accuracy for GroundingDINO and Qwen2.5-VL on challenging medical datasets. Authors from the same vendor group are involved in both.

- Rule: Use a fine-tuned detector when classes are fixed, imagery is out of distribution, or real-time latency, boxes or counts are needed. Use a VLM for open-ended questions, changing categories, or to draft labels that people then check.
- Source: https://arxiv.org/abs/2511.09554 (2026-02 (v2))

### 10. [moderate] [CONFIRMED]

In EVA-Bench (12 voice systems, 213 scenarios), the best accuracy came from a cascade (0.504) and the best experience from speech-to-speech (0.589); no system exceeded 0.5 on both. Accents cost cascades 10 points of task completion on average, with no significant accuracy loss for speech-to-speech. Speech-to-speech had 24.6 points more conversations with policy violations, a comparison the authors call potentially confounded. The three most accurate cascades averaged over 5 s on tool-call turns.

Fact-check note: All figures match: 0.504 cascade, 0.589 S2S, none above 0.5 on both, 10-point mean accent drop, +24.6 pp policy violations ('potentially confounded'), over 5 s on tool-call turns. The 12 systems were 7 cascade, 2 hybrid and only 3 S2S. The authors' sample caveat was not checked.

- Rule: Choose a cascade when transcripts, policy checks before speech, or replaceable stages are required. Choose speech-to-speech when turn-taking and accent robustness dominate, and add policy checks outside the model. Decide on your own calls: the authors say their sample precludes broad claims about model classes.
- Source: https://arxiv.org/html/2605.13841v3 (2026-05)

### 11. [strong] [CONFIRMED]

Voice agents trail text agents on comparable tasks, and single-run scores mislead. On tau-Voice (278 tasks), GPT-5 with reasoning in text completed 85%, against 31-51% for voice in clean audio and 26-38% with noise and accents. (In EVA-Bench, GPT-Realtime-1.5's accuracy went from 0.710 on pass@5 to 0.283 on pass^5.)

Fact-check note: tau-Voice abstract: 278 tasks, 85% text GPT-5 with reasoning, 31-51% clean, 26-38% with noise and accents. EVA-Bench confirms GPT-Realtime-1.5 accuracy of 0.710 pass@5 vs 0.283 pass^5; that part needs its own citation (arXiv 2605.13841).

- Rule: Run the same scenarios in text first to separate reasoning failures from speech failures. Then test clean audio, then noise and accents. Report pass^k (all k runs succeed), not only pass@1 or pass@k.
- Source: https://arxiv.org/abs/2603.13686 (2026-03-14)

### 12. [moderate] [CONFIRMED]

WER hides which errors matter. In paired tests on 594 utterances, joint tool-call accuracy fell from 82.3% on reference transcripts to 71.9-74.9% on ASR transcripts. Edits to numbers and negation cost 21.9-25.7 points, while matched control edits cost 1.4-2.9. EVA-Bench separately found key-entity transcription accuracy correlated with cascade task completion at r = 0.93.

Fact-check note: Abstract matches: 594 utterances, 82.3% vs 71.9-74.9% across three ASR front ends, number/negation edits cost 21.9-25.7 points vs 1.4-2.9 for controls. EVA-Bench confirms r = 0.93 (p = 0.002), across its cascade systems only, so a small sample.

- Rule: Track accuracy on names, numbers, dates, IDs and negations, plus final tool-argument accuracy. Read back critical values and confirm before any write. Use WER only to compare ASR engines on the same audio.
- Source: https://arxiv.org/abs/2610.17619 (2026-10-13)

### 13. [contested] [CORRECTED]

Endpointing is an explicit trade between speed and cutting people off. LiveKit reports its v1 detector falling from 9.9% false cutoffs at 300 ms to 4.5% at 600 ms; Deepgram Flux went from 12.9% to 9.9%. LiveKit built the model, benchmark and datasets.

**Corrected by fact-check, use this instead:** Rates are right (LiveKit 9.9% to 4.5%, Flux 12.9% to 9.9%), and benchmark and datasets are LiveKit's. But 300/600 ms is a response 'latency budget', apparently mean latency, not an endpointing silence setting. The rule's '300-600 ms of endpointing' should say latency budget.

- Rule: Set a false-cutoff target first, then sweep the endpointing policy to find the latency it costs. Use about 300-600 ms of endpointing as a starting range, not a standard. Tune on one set of recorded calls and verify on another, per language and at 8 kHz for telephony.
- Source: https://livekit.com/blog/solving-end-of-turn-detection (2026-06-17)

### 14. [strong] [CONFIRMED]

Barge-in handling depends on transport. With OpenAI Realtime over WebRTC or SIP, the server knows the playback position and truncates unheard audio itself. Over WebSocket, the client must stop playback, drop queued audio and send conversation.item.truncate with the milliseconds actually heard. Truncation does not yield a truncated transcript. Sessions last at most 60 minutes.

Fact-check note: Docs match: the server buffers and truncates for WebRTC/SIP; a WebSocket client must stop playback, discard queued audio and send conversation.item.truncate with audio_end_ms. No truncated transcript is provided, though the unplayed portion's text is removed. Maximum session is 60 minutes.

- Rule: On WebSocket or telephony media streams, track played milliseconds, not sent milliseconds. Test that after an interruption the model does not assume the user heard the unplayed part. Separately test that background tool calls were cancelled or reconciled: stopping audio does not prove work stopped.
- Source: https://developers.openai.com/api/docs/guides/realtime-conversations (undated live docs, read 2026-12-26)

### 15. [moderate] [not checked]

Voice latency numbers are often not comparable: time to endpoint, delay after endpoint and time to audible playback differ. A 2026 survey found only 13 of 91 evaluation works check external state or action traces. It cites a system scoring 82.5% on tool-selection F1 but 33.0% on Pass@1.

- Rule: Define latency as end of user speech to first useful audible audio, and report p50 and p95 with filler acknowledgements timed separately. Judge success by querying the booking, ticket or database, never by the agent's closing statement. Test recovery after interruption as its own metric.
- Source: https://arxiv.org/html/2609.30798 (2026-11-19 (v2))

### 16. [strong] [CONFIRMED]

The US FCC holds that TCPA limits on artificial or prerecorded voice cover AI-generated voices, with no exception for technology claiming to equal a live agent. Outbound calls need prior express consent (written for telemarketing), caller identification at the start, and opt-out methods for marketing calls.

Fact-check note: FCC 24-17 matches: AI voices covered, no 'carve out' for live-agent equivalents, prior express consent (written for telemarketing), identity at the outset, opt-out for marketing. Omitted: consent is not needed for emergencies or where an exemption applies. Later rulings not checked.

- Rule: Before enabling outbound AI calling to US numbers, gate dialling on a stored consent record, identify the responsible entity in the first utterance and honour opt-out. Have counsel check later court rulings and state law, which this source does not cover.
- Source: https://docs.fcc.gov/public/attachments/FCC-24-17A1.txt (2024-02-08)

### 17. [moderate] [CONFIRMED]

EU AI Act Article 50 transparency duties have applied since 2 August 2026. Per a legal commentary, generative systems marketed before that date had until 2 December 2026 to meet the output-marking duty, now passed. Outputs must be both machine-readably marked and detectable. The Code of Practice is voluntary; deployers must disclose deepfakes.

Fact-check note: Commentary supports every element. Search summaries of secondary sources agree, placing the transition in Regulation (EU) 2026/1744 and limiting it to Article 50(2) marking. EUR-Lex returned an empty page, so the primary text remains unread.

- Rule: For products reaching EU users, record whether you are provider or deployer, verify outputs still carry a detectable mark after your own resize, transcode and CDN steps, and show a visible label for deepfakes. Get legal review: the transition rule was read in commentary, not the regulation.
- Source: https://lawandtechnology.eu/en/transparency-ai-generated-content-article-50-guidelines-ai-act-en/ (2026)

### 18. [moderate] [not checked]

Provenance signals can contradict each other. Researchers built images with a valid C2PA manifest claiming human authorship while the pixels carried an AI watermark; each check passed alone. The C2PA explainer says credentials do not establish truth, can be stripped, and that absence says nothing about trustworthiness.

- Rule: Apply signed metadata plus a watermark, and check them jointly: treat disagreement as a finding. Never display 'verified authentic' from a manifest alone, or 'not AI' from a missing one.
- Source: https://arxiv.org/abs/2603.02378 (2026-10-17 (v3))

### 19. [moderate] [not checked]

Automatic image-generation metrics go stale as generators improve. GenEval now diverges from human judgement by up to 17.7% absolute error and is saturated. Its successor scores individual visual primitives and combines them, which the authors show aligns better with people than holistic judges.

- Rule: Break each prompt into yes/no checks (object, count, attribute, relation, legible text) and score them separately. Re-validate the judge against fresh human labels whenever the generator or judge changes. Keep blind pairwise human preference for aesthetics.
- Source: https://arxiv.org/abs/2512.16853 (2025-12-18)

### 20. [moderate] [not checked]

No page representation wins universally for web agents. Weaker models did better on compact accessibility trees and hallucinated more with long input. Stronger models benefited from full HTML, more so with larger thinking budgets. Observation history helped in most settings, and diffs were a token-efficient way to supply it. Read from the abstract only.

- Rule: Prefer an API, then code or DOM control, then screenshots for canvas, visual state or unlabelled UI. Test tree, HTML and hybrid on your own tasks with the chosen model, and repeat on model upgrade. Pass history as diffs.
- Source: https://arxiv.org/abs/2604.01535 (2026-04-02)

### 21. [strong] [CONFIRMED]

Computer-use leaderboard numbers need auditing. Epoch AI judged that about 15% of OSWorld tasks need only a terminal, a further 30% or so can be largely scripted, and about 10% have serious errors. (An audit reported in arXiv 2605.12673 could nearly max out nine of ten agent benchmarks without solving tasks; OSWorld and WebArena fell to 0% hack rate within three patch rounds.) This shows exploitability, not that published scores were inflated.

Fact-check note: Epoch: about 15% terminal only, an additional 30% scriptable, about 10% with serious errors. BenchJack: near-perfect on 9 of 10 benchmarks; OSWorld and WebArena at 0% within three rounds. The BenchJack part needs its own citation (arXiv 2605.12673).

- Rule: Do not select a model on one OSWorld or WebArena figure. Record benchmark version, harness, step cap and whether the score was self-reported. In your own evals, keep answers and graders outside the agent's reach, avoid substring matching, and run a do-nothing agent and an adversarial agent to prove the grader fails them.
- Source: https://epoch.ai/blog/what-does-osworld-tell-us-about-ais-ability-to-use-computers (2025-10-30)

### 22. [moderate] [CONFIRMED]

Long GUI workflows are still unreliable. On OSWorld 2.0 (108 tasks, over 300 steps on average), the best model in the paper fully completed 20.6%, with a 54.8% partial score; a later model was reported above 45%. Named failures: guessing instead of asking, submitting unfinished work, forgetting early details by about step 300, acting on stale screenshots.

Fact-check note: Post matches: 108 tasks, over 300 steps on average, 20.6% full and 54.8% partial (Claude Opus 4.8), later Claude Fable 5.1 above 45%, and all named failures. Add that OSWorld 2.1, a bug-fix release, is now the recommended version. The original paper was not opened.

- Rule: Split long GUI jobs into checkpointed segments with externally verified state. Persist extracted facts outside the context, re-capture before acting, and cap steps, time and spend. Report full completion separately from partial credit.
- Source: https://snorkel.ai/blog/osworld-2-0-why-computer-use-agents-fail-most-tasks/ (2026-09-03)

### 23. [moderate] [CONFIRMED]

Prompt-level defence does not contain a hijacked browser agent. In one study, page text made logged-in agents complete an unauthorised action in 73 of 73 undefended runs, and 7 of 10 consent attacks still succeeded with an instruction-only defence. A service-side check against the target named in the user's task rejected 70 of 70. Single-author preprint, read from the abstract.

Fact-check note: Abstract matches: 73 of 73 undefended, 7 of 10 consent attacks despite the instruction defence, 70 of 70 refused by the service gate; sole author. Scope is narrow: OAuth-like grants and webhook registration, one open-source framework, models from two providers. The 7/10 sample is tiny.

- Rule: Fix the allowed action, account and target from the user's request before the agent reads any page, and enforce it in code at the point of commit. Show the real target in the confirmation. Treat all page, document and screenshot text as unable to grant permission.
- Source: https://arxiv.org/abs/2610.15138 (2026-10-10)

### 24. [strong] [CORRECTED]

Vendor safeguards reduce injection but do not eliminate it. Anthropic reported Opus 4.5's browser attack success falling from 8.0% (model only) to 1.4% with improved safeguards against an internal adaptive attacker allowed 100 attempts per environment. It says a 1% rate is still meaningful risk and no browser agent is immune.

**Corrected by fact-check, use this instead:** 8.0%, 1.4%, 100 attempts and the 1% caveat are right. But 'falling from 8.0% (model only)' skips the earlier safeguards, which scored 7.6%; the improvement over those was 7.6% to 1.4%. Figures are for Claude for Chrome and vendor-run; no independent source was found.

- Rule: Assume compromise will happen. Use an isolated VM or fresh browser profile, a domain allowlist and least-privilege accounts, and ask for human approval before purchases, sending data, terms acceptance or destructive changes. Check before each action block runs, because batches can finish a multistep action in one turn. Do not compare rates across vendors.
- Source: https://www.anthropic.com/research/prompt-injection-defenses (2025-11-24)

### 25. [contested] [UNVERIFIABLE]

Whether to index page images or text depends on the corpus. In ViDoRe V3, Jina-v4 scored 57.6 NDCG@10 on images and 50.4 on text, but a text reranker added 13.2 points and made the text pipeline best overall (63.6), while a visual reranker added 0.2. Model bounding-box grounding was poor: F1 0.089 at best, against 0.602 between humans. ArXivDoc authors report the opposite ranking: text wins on scientific papers, even for figure queries.

**Unverifiable by fact-check, use this instead:** The ViDoRe V3 figures all match the paper: 57.6 vs 50.4, +13.2 to 63.6, +0.2 visual, F1 0.089 vs 0.602 human. The ArXivDoc 'opposite ranking' claim has no citation in the finding and I did not check it; add a source.

- Rule: Start with text retrieval plus a strong reranker as the baseline. Add page-image retrieval only if it wins on your labelled queries, sliced by evidence type (prose, table, chart). Pass page images to the generator for visually hard questions. Do not ship model-drawn evidence boxes unmeasured; cite the page instead.
- Source: https://arxiv.org/html/2601.08620v2 (2026-01)

## Failure modes

- Coordinates are shifted because the provider resized the image silently, the wrong tier's limits were used, or values were divided by padded dimensions.
- Extraction accuracy is reported only over outputs that parsed, hiding invalid, empty and truncated responses.
- Long tables are silently truncated: output is valid JSON with most rows missing.
- Structured-output mode is assumed to be safer, but the provider rejects or degrades on a complex schema.
- A value is correct but the cited page or box is wrong, or no evidence is given for computed values.
- Review routing uses the model's self-reported confidence, which is high for nearly everything.
- Rotated pages or tables are sent to the parser uncorrected.
- A VLM count or chart reading is stored as fact without a detector, source data or review.
- A vision eval passes even with the image removed, so it measures priors instead of perception.
- Voice quality is signed off on WER while numbers, names and negations are wrong in tool arguments.
- Endpointing is tuned for speed on clean English audio, then cuts off callers who pause, have accents or use 8 kHz lines.
- After barge-in, the model believes the user heard audio that was never played, or a background tool call completes anyway.
- Voice latency is reported as an average, or measured to a filler phrase, hiding slow tool-call turns.
- A voice or GUI agent announces success and nobody checks the database or saved state.
- An injected page instruction redirects a logged-in agent, and a vague approval prompt hides the changed target.
- An approval is given once, but a batched action or a changed page does something different at execution.
- A GUI agent acts on a stale screenshot, or loses early facts over hundreds of steps.
- Models are chosen from a self-reported benchmark score with an unknown version, harness or step limit.
- The provenance mark is added at generation and then stripped by the product's own image pipeline.
- An image-generation judge is never re-validated and drifts from human judgement.

## Skill ideas

### multimodal-build-and-eval (advanced)

Fixes: Teams choose a model from a leaderboard or component metric, ship on demos, and find that fields, counts, calls or GUI tasks fail silently. This is the ONE dedicated skill recommended for the pack: a router with references documents.md, vision.md, voice.md, generation.md and computer-use.md.

- 1. Name the modality, the final outcome to verify, and the cost of a wrong answer. Load only the matching reference file.
- 2. Check whether the modality is needed: an API, native PDF text or structured source beats pixels or audio.
- 3. Build a small labelled set from real inputs before choosing a model. As a starting judgement, not a sourced threshold, use 30-50 cases including the ugly ones: rotated, noisy, accented, long.
- 4. Run a cheap baseline and one alternative architecture on the same set.
- 5. Score the outcome, not the component. Documents: field accuracy, omissions, hallucinations, zero-error documents, evidence. Vision: task accuracy by slice plus an image-removed run. Voice: verified end state, entity accuracy, p50/p95 latency, false cutoffs, pass^k. Generation: per-primitive checks plus blind human preference. GUI: verified end state, steps, cost, unsafe actions.
- 6. Count invalid, empty and timed-out runs as failures.
- 7. Move exact work (counting, arithmetic, validation, reconciliation) into code or specialised models.
- 8. Define the human-review or confirmation route and its threshold from measured data.
- 9. Record model id, resolution or detail setting, sample rate, prompt version and date with results. Re-run on any change.
- 10. Teach: explain in one or two sentences why the chosen architecture beat the alternative on this data.

Done when: A saved eval run compares at least two approaches on the labelled set, reports outcome-level scores by slice with failures included, states cost and p95 latency, and names a review or confirmation rule with its measured threshold.

### document-extraction (reference file: documents.md) (practitioner)

Fixes: Extraction returns plausible JSON with missing rows, invented values and no usable evidence.

- Classify pages: born-digital, scan, form, dense table, rotated. Fix rotation first.
- Born-digital: send layout-preserving text plus page image. Bulk conversion: try a small specialised document VLM. Hard, low-volume: try a frontier VLM or agent.
- Set DPI by sweep; do not reduce it on intuition.
- Split wide schemas and long record lists. Inline $defs for small models. Compare native structured output with prompt plus validator.
- Allow null explicitly and require page evidence for each field, plus a box only if grounding is measured.
- Validate in code: types, totals, row counts, cross-field rules, value found in source text.
- Assign a metric to each field. Report omission and hallucination separately, and the zero-error document rate.
- Calibrate review routing with a risk-coverage curve on labelled data, and sample accepted items for ongoing audit.

Done when: Every schema field has a metric and a score, invalid outputs are in the denominator, reconciliation checks run in code, and the review threshold cites a measured error rate at a stated coverage.

### voice-agent (reference file: voice.md) (advanced)

Fixes: Agents that sound good in a demo cut callers off, mishear key values, or claim actions they did not complete.

- Pass the scenarios in text before adding speech.
- Choose cascade for control and audit, speech-to-speech for turn-taking and accents. Confirm on your own calls.
- Set targets for false cutoffs and end-of-speech to useful audio, then tune endpointing to meet both on held-out recordings.
- Implement interruption for your transport and test what the model believes was heard.
- Read back and confirm names, numbers, dates and negations before any write.
- Test ladder: clean synthetic, recorded humans, noise and accents, 8 kHz telephony, simulated multi-turn, limited live pilot.
- Verify the end state in the backend. Report pass^k, and p50 and p95 with tool-call turns shown separately.
- Outbound: check stored consent before dialling, identify the caller, honour opt-out.

Done when: A report shows verified task success and pass^k for clean and degraded audio, critical-entity accuracy, false-cutoff rate, p50/p95 latency, and a passing interruption test.

### gated-computer-use (merge into the pack's agent-security skill, with computer-use.md as reference) (expert)

Fixes: A browser or desktop agent follows page text, acts on a changed target, or reports success on unfinished work.

- Pick the narrowest interface: API, then code or DOM, then screenshots.
- Isolate: disposable VM or fresh profile, domain allowlist, least-privilege account, no secrets in screenshots or page text.
- Before the agent browses, derive allowed actions and targets from the user's request.
- Classify actions: read, reversible write, irreversible or data-sending. Require approval for the last class, showing the real target.
- Enforce the check in code immediately before the action, including inside batches. Re-check the target at execution.
- Re-capture the screen before acting and after each short group of actions. Cap steps, time and spend.
- Verify the end state through an independent read, not the agent's message.
- Eval: normal tasks, injected-page tasks, a do-nothing agent, and a grader the agent cannot reach.

Done when: Injected-page tests show no out-of-scope action reaching the service because code rejected it, irreversible actions cannot run without approval, and task success is confirmed by an independent state check.

## Best sources

- [Coordinates and bounding boxes (Claude docs)](https://platform.claude.com/docs/en/build-with-claude/vision-coordinates): Exact resize algorithm, tier limits, tested helper code and an option to fail on silent resizing.
- [Computer use tool (Claude docs)](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool): Isolation, confirmation, screenshot sizing (roughly 1,000-1,800 tokens each), pruning and verification guidance.
- [Images and vision (OpenAI docs)](https://developers.openai.com/api/docs/guides/images-vision): Detail levels, patch cost formula and a candid limitations list.
- [Computer use (OpenAI docs)](https://developers.openai.com/api/docs/guides/tools-computer-use): When to use code, DOM or screenshots, plus confirmation at execution time.
- [Voice agents (OpenAI docs)](https://developers.openai.com/api/docs/guides/voice-agents): Vendor's architecture choice guidance and staged evaluation (synthetic, human recordings, simulated calls).
- [ExtractBench: complex structured extraction](https://arxiv.org/html/2602.12247v2): Per-field metrics, omission versus hallucination, and evidence that structured output can hurt.
- [EVA-Bench](https://arxiv.org/html/2605.13841v3): Direct cascade versus speech-to-speech comparison with perturbations, pass^k and stated limits.
- [Evaluating Real-Time Voice Agents: A Survey](https://arxiv.org/html/2609.30798): Reporting contract for timing, recovery and grounded outcomes.
- [ViDoRe V3](https://arxiv.org/html/2601.08620v2): Image versus text retrieval, reranking and grounding compared in one benchmark.
- [BenchJack: auditing AI agent benchmarks](https://arxiv.org/html/2605.12673v1): Taxonomy of eight grader flaws and a checklist reusable for your own evals.
- [What does OSWorld tell us about AI's ability to use computers? (Epoch AI)](https://epoch.ai/blog/what-does-osworld-tell-us-about-ais-ability-to-use-computers): Independent validity review of the most-quoted computer-use benchmark.
- [The Agent Clicks Approve](https://arxiv.org/abs/2610.15138): Shows the case for enforcing authority at the service, not in the prompt.
- [C2PA Explainer 2.2](https://spec.c2pa.org/specifications/specifications/2.2/explainer/Explainer.html): States what credentials do not prove. Newer versions exist, up to 2.5.
- [EU Code of Practice on AI-generated content (European Commission)](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content): Official status, dates and deployer duties.

## Not found or not confirmed

- The Claude Vision page's own limitations list and the PDF-support page's per-page token costs and page limits: both fetches were saved to local files too large to show inline, and auto mode denied reading the saved Vision copy. I did not retry either. The coordinates page supplied the resize limits; check the rest on the live pages.
- The technique-level text of the EU Code of Practice (for example metadata plus watermark) and Regulation (EU) 2026/1744 itself. The Commission pages opened do not name techniques; search summaries from compliance sites did, so this needs checking in the Code PDF.
- Primary text on voice-cloning consent, performer likeness, copyright and training-data rights, or provider terms for generated media. Only the FCC ruling and the new EU ban on non-consensual intimate imagery (via commentary) were found.
- A first-party production write-up with live-traffic latency and task-success figures for voice agents. Results were preprints and vendor benchmarks.
- A peer-reviewed standard for an acceptable end-to-end voice latency budget. No universal number is supported by what I read.
- A clean measurement of entity accuracy on identical audio at wideband versus 8 kHz telephony. The one telephony paper opened is vendor-authored, mostly pt-BR, and had no live PSTN test.
- A chart-reading benchmark with frontier models and a human baseline. Chart weakness rests on OpenAI's documentation here.
- A controlled comparison of accessibility tree, HTML, screenshot and hybrid on both success and cost with current models.
- Text-to-speech evaluation evidence (MOS limits). Video evaluation is thin too: PVBench argues for physical measurements over VLM judgement, but its abstract gives no agreement score.
- Official SynthID robustness figures; only third-party numbers appeared, so none are cited.
- Full papers for ArXivDoc, tau-Voice, SpeechEvalX, ExtractConf, BedBench, RF-DETR, Roboflow100-VL, GenEval 2, the C2PA/watermark conflict study and the browser-authority study: abstracts only. EVA-Bench, ViDoRe V3, BenchJack and the voice survey were read as long but truncated text.
- Current provider injection-resistance figures from system cards. The Anthropic numbers cited are from November 2025; newer ones appeared only in secondary coverage.

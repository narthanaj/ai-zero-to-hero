# Multimodal

Open when the feature reads documents, images or audio, speaks, or generates media. Read the first section and the one that matches.

## For every modality

- First ask whether you need it: an API, a PDF's own text layer or a structured export beats pixels or audio.
- Score the outcome, not the component. A good OCR score or word error rate does not show the task succeeded.
- Put ugly real inputs (rotated, noisy, accented, long) in the step 4 set.
- Move counting, arithmetic and reconciliation into code.
- Do not route to human review on the model's stated confidence. Use disagreement between two independent passes, value-found-in-source and business rules, then set the threshold on labelled data.

## Documents

1. Sort pages: digital text, scan, form, dense table, rotated. Correct rotation before parsing.
2. For digital PDFs, send layout-preserving text plus the page image. For bulk page-to-text conversion, also try a small specialised document model.
3. Test resolution before lowering it to save cost; the loss varies widely by model.
4. Split wide schemas and long tables into sections or row batches. On complex schemas native structured output is not always safer: in one benchmark it lowered valid output from 51% to 37%. Compare it with prompt plus validator on yours.
5. Require a page reference per field. Treat model-drawn boxes as unproven until measured.
6. Reconcile in code: row counts, totals, page coverage, value present in the source text.

Report omitted and invented values separately, plus the share of documents with no errors. That share sets the review workload.

## Vision

- Providers may resize images silently, which shifts coordinates. Resize to the documented limit yourself, map results back to the original, and turn on any option that rejects oversized images.
- Set the detail level explicitly and compute cost from image dimensions.
- Never store a model's count, exact position or chart reading as fact without a detector, the source data or review.
- For fixed classes at high volume, test a trained detector against the general model.
- Rerun the set with the image removed. If the score holds, the test does not measure vision.

## Voice

- Pass the scenarios in text first, to separate reasoning failures from speech failures. Then test clean audio, then noise, accents and phone quality.
- A cascade (speech-to-text, model, text-to-speech) gives transcripts and a place to check policy before speaking. Speech-to-speech held up better on accents in one 12-system benchmark and needs policy checks outside the model. Decide on your own calls.
- Track accuracy on names, numbers, dates, ids and negations. Read critical values back before any write.
- Set a limit on cutting callers off first, then tune end-of-turn detection for speed within it.
- On interruption with OpenAI Realtime over WebSocket, your client must stop playback, drop queued audio and report how much was **played**, not sent; other transports and providers differ. Check separately that background tool calls were cancelled or reconciled.
- Measure from end of user speech to first useful audio, at p50 and p95, with filler phrases and tool-call turns shown apart. Confirm success in the backend, not from what the agent said.
- US calls with an AI voice generally need prior consent, caller identification and, for marketing, an opt-out. Block dialling without a stored consent record and tell the user to get legal advice before launch.

## Generated media

- Split each prompt into yes/no checks (object, count, attribute, relation, readable text). Use blind human comparison for style.
- Recheck an automatic judge against fresh human labels when the generator or judge changes.
- For EU users, outputs may need a machine-readable mark and deepfakes a visible label. Verify the mark survives your own resize, transcode and CDN steps, and tell the user to get legal review.
- Never show "authentic" from a provenance record alone, or "not AI" because one is missing.

## Controlling a browser or desktop

That is an agent: call `build-agent` and `secure-agent`.

## Sources

- https://platform.claude.com/docs/en/build-with-claude/vision-coordinates
- https://developers.openai.com/api/docs/guides/images-vision
- https://developers.openai.com/api/docs/guides/realtime-conversations
- Specialised document models: https://github.com/opendatalab/OmniDocBench
- Document extraction: https://arxiv.org/html/2602.12247v2 and https://arxiv.org/html/2611.33791v1
- Text plus image, resolution: https://arxiv.org/html/2603.15118v1
- Extraction confidence: https://arxiv.org/abs/2606.24420
- Counting: https://arxiv.org/abs/2610.39639
- Detectors: https://arxiv.org/abs/2511.09554
- Voice: https://arxiv.org/html/2605.13841v3, https://arxiv.org/abs/2603.13686, https://arxiv.org/abs/2610.17619 and https://arxiv.org/html/2609.30798
- AI voice calls: https://docs.fcc.gov/public/attachments/FCC-24-17A1.txt
- EU marking, commentary: https://lawandtechnology.eu/en/transparency-ai-generated-content-article-50-guidelines-ai-act-en/
- Image judges: https://arxiv.org/abs/2512.16853
- Provenance conflicts: https://arxiv.org/abs/2603.02378

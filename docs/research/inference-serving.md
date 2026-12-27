# inference-serving

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Serving decisions reduce to arithmetic plus honest load tests. Default to a hosted API; self-host only for data or model control, or when a calculated break-even holds at realistic utilization against the cached API price. One 2026 case study found shared on-prem 40% cheaper and dedicated on-prem 44% dearer than a cached API, but it covers one developer. vLLM and SGLang are the live defaults: Hugging Face's TGI was archived in March 2026 and points to both. I found no trustworthy independent engine ranking, so benchmark your own traffic. Prompt caching is usually the first hosted-API lever, and it fails silently (minimum lengths, lookback limits, parallel first requests). For self-hosting, watch preemption, CPU cores and KV capacity before touching exotic features. Speculative decoding suits low-to-medium QPS; disaggregation controls tail latency, and vLLM says it does not raise throughput. Gateways can silently change provider, quantization and parameters, so pin them. Quality regressions can come from routing, precision or compilers, so run quality evals against production serving. Pages were read through an extraction tool, two only in part; vLLM pages were developer-preview docs.

## Findings

### 1. [weak] [CONFIRMED]

In one 28-day-per-arm case study, on-prem TCO was 40.1% lower than the cached Claude API when GPUs were shared ($5,859 vs $9,774) and 43.8% higher when dedicated ($14,051). Caching had cut the API bill by 88.6%. The authors say a committed-use discount of about 45% would roughly erase the shared advantage. One developer, one repo, non-randomized, with model and harness confounded.

- Rule: Compare self-hosting with the cached and discounted API price, not list price. Bill all reserved GPU hours, plus operations and rework labor. Treat dedicated low-utilization GPUs as presumptively more expensive.
- Source: https://arxiv.org/html/2607.13080 (2026-07-13)

### 2. [strong] [CONFIRMED]

Hugging Face TGI was archived read-only on 21 March 2026. Its README recommends vLLM and SGLang going forward, and llama.cpp or MLX for local use.

- Rule: Do not start new deployments on TGI; plan migration of existing ones.
- Source: https://github.com/huggingface/text-generation-inference (2026-03-21)

### 3. [strong] [CONFIRMED]

When KV cache runs out, vLLM preempts requests and recomputes them, which hurts end-to-end latency. Documented remedies: leave gpu_memory_utilization unset or raise it, lower max_num_seqs or max_num_batched_tokens, or increase tensor or pipeline parallelism.

- Rule: Alert on the preemption count. If it is frequent, free KV memory or lower concurrency before adding features.
- Source: https://docs.vllm.ai/en/latest/configuration/optimization/ (developer-preview docs, read 2026-12-26)

### 4. [strong] [CONFIRMED]

In vLLM, max_num_batched_tokens trades latencies: small values such as 2048 improve inter-token latency, higher values improve TTFT, and above 8192 is advised for throughput, especially small models on large GPUs. Chunked prefill is on by default where possible and decodes are scheduled first.

- Rule: Decide which SLO is binding (TTFT, ITL or throughput), then sweep this setting first.
- Source: https://docs.vllm.ai/en/latest/configuration/optimization/ (developer-preview docs, read 2026-12-26)

### 5. [strong] [CONFIRMED]

vLLM needs at least 2+N physical CPU cores for N GPUs, or 2x(2+N) vCPUs with hyperthreading. The engine core loop is sensitive to CPU starvation, and low GPU utilization may indicate CPU contention.

- Rule: When GPU utilization is low under load, check CPU cores and container limits before tuning GPU settings.
- Source: https://docs.vllm.ai/en/latest/configuration/optimization/ (developer-preview docs, read 2026-12-26)

### 6. [strong] [not checked]

SGLang tuning targets: #queue-req of 100-2000, token usage above 0.9, and 5-8 GB available_gpu_mem just before ready. With low usage and a queue, lower schedule-conservativeness to about 0.3; with frequent KV-full retractions, raise it to about 1.3. About one retraction warning per minute is fine. These are throughput-oriented targets.

- Rule: Read these log values under steady load and change one flag at a time. Do not hold a deep queue on latency-sensitive services just to hit the range (my inference).
- Source: https://docs.sglang.io/advanced_features/hyperparameter_tuning.html (read 2026-12-26)

### 7. [strong] [not checked]

SGLang advises preferring data parallelism over tensor parallelism for throughput whenever GPU memory allows, using separate servers behind sgl-router rather than --dp-size. vLLM frames TP as for models too big for one GPU or to free KV memory.

- Rule: If the model plus sufficient KV fits on one GPU, run replicas behind a router. Use TP only for fit, KV headroom or a measured latency need.
- Source: https://docs.sglang.io/advanced_features/hyperparameter_tuning.html (read 2026-12-26)

### 8. [strong] [not checked]

vLLM prefix caching reuses only full blocks and chains hashes from the first block. A per-request cache_salt restricts sharing to the same salt, protecting against timing inference. Non-cryptographic hashes carry a multi-tenant leak risk.

- Rule: Put stable content first. In multi-tenant serving, set cache_salt per trust boundary and keep a sha256-family hash.
- Source: https://docs.vllm.ai/en/latest/design/prefix_caching/ (developer-preview docs, read 2026-12-26)

### 9. [strong] [CONFIRMED]

Claude prompt caching: writes cost 1.25x (5m) or 2x (1h) base input; reads cost 0.1x, or 0.05x-0.025x on some newer models. Prompts under the model minimum (512-4,096 tokens) are silently uncached. Maximum 4 breakpoints, with a 20-position lookback each. An entry is available only once the first response starts.

- Rule: Put the breakpoint on the last identical block. Warm the cache before fan-out. Assert cache_read_input_tokens > 0 on a second request in a test.
- Source: https://platform.claude.com/docs/en/build-with-claude/prompt-caching (read 2026-12-26)

### 10. [strong] [CONFIRMED]

OpenAI caching: GPT-5.6 and later need at least 1,024 visible input tokens and charge writes at 1.25x (30m) or 2.5x (12h), with reads at 0.1x for most of those models. Before GPT-5.6, writes had no extra charge and the docs advise about 15 requests per minute per prompt_cache_key. Cached tokens still count toward TPM.

- Rule: Recompute cache economics on each model upgrade, since writes may now cost extra. Do not count caching as rate-limit relief on OpenAI.
- Source: https://developers.openai.com/api/docs/guides/prompt-caching (read 2026-12-26)

### 11. [moderate] [CONFIRMED]

Across 500,000+ evaluations on the Llama-3.1 family, FP8 was effectively lossless, tuned INT8 lost about 1-3%, and INT4 weight-only rivaled 8-bit. W4A16 was most cost-efficient for synchronous serving, W8A8 for asynchronous continuous batching.

- Rule: Start with FP8 on supported hardware under concurrent load; consider W4A16 for low concurrency or tight memory. Re-run your own task evals, as results come from one model family.
- Source: https://arxiv.org/abs/2411.02355 (2024-11-04, revised 2026-05-26)

### 12. [strong] [not checked]

By default vLLM falls back to 16-bit activations when it lacks a kernel for the checkpoint's activation scheme (W8A8 runs as W8A16), with one logged warning. VLLM_STRICT_QUANT_SCHEME=1 makes startup fail instead, though it does not catch every fallback.

- Rule: Set strict mode in benchmark and CI environments, and grep startup logs so you know which scheme ran.
- Source: https://docs.vllm.ai/en/latest/features/quantization/ (developer-preview docs, read 2026-12-26)

### 13. [strong] [not checked]

vLLM positions speculative decoding for inter-token latency on memory-bound workloads at medium-to-low QPS. EAGLE, MTP and draft models gain most; n-gram and suffix gain less but add no extra load at peak. Standard methods are lossless up to numerical precision; FLy is lossy.

- Rule: Enable it only after measuring acceptance and throughput at peak QPS on real prompts. Compare TPOT rather than ITL, since vLLM's ITL counts gaps between streamed outputs, not tokens.
- Source: https://docs.vllm.ai/en/latest/features/speculative_decoding/ (developer-preview docs, read 2026-12-26)

### 14. [contested] [UNVERIFIABLE]

vLLM says disaggregated prefill does not improve throughput and is experimental; it offers separate TTFT/ITL tuning and tail-latency control. DistServe reports 7.4x more requests or 12.6x tighter SLO, measured as SLO-constrained rate against 2024-era systems, so the two claims use different metrics.

**Unverifiable by fact-check, use this instead:** The vLLM half is confirmed on the cited page. The DistServe figures (7.4x, 12.6x) are not from the cited page and the DistServe paper was not opened here; cite it separately before using them.

- Rule: Consider disaggregation only when tail ITL fails its SLO after tuning chunked prefill, and judge it on goodput, not tokens/s.
- Source: https://docs.vllm.ai/en/latest/features/disagg_prefill/ (developer-preview docs, read 2026-12-26; DistServe is OSDI 2024)

### 15. [strong] [CONFIRMED]

vllm bench defaults to request-rate=inf (everything sent at once). Repeated runs can hit the prefix cache and inflate throughput because the seed defaults to 0. The docs suggest planning at 80-90% of reported maximum concurrency.

- Rule: For SLO tests use finite Poisson rates, vary the seed or reset the server between runs, and report p99 including client queue time.
- Source: https://docs.vllm.ai/en/latest/benchmarking/cli/ (developer-preview docs, read 2026-12-26)

### 16. [weak] [not checked]

Floor-first triage: compute the hardware latency floor and KV capacity wall before sweeping configs, and stop tuning within about 1.3x of the floor. Capacity wall: B_max = (HBM - weights - overhead) x s_KV / (sequence length x KV bytes per token). The author says the thresholds rest on practitioner experience; the validation sweep has not been run.

- Rule: Calculate B_max first and discard layouts that cannot hold target concurrency x context. Use 1.3x as a heuristic, not a law.
- Source: https://arxiv.org/html/2607.05876v2 (2026-07)

### 17. [strong] [CONFIRMED]

Temperature 0 is not deterministic on typical servers because batch size changes with load: 1,000 identical requests gave 80 distinct outputs. Batch-invariant kernels made all 1,000 match, at about 1.6x run time in a separate test on a smaller model.

- Rule: Do not write exact-match tests against served models. Use tolerant graders and repeated samples, and pay for deterministic kernels only when needed.
- Source: https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/ (not captured)

### 18. [strong] [CONFIRMED]

Three overlapping Anthropic serving bugs (misrouting, TPU misconfiguration, approximate top-k miscompilation) degraded quality. Misrouting peaked at 16% of Sonnet 4 requests in the worst hour, and sticky routing concentrated harm on the same users. Existing evals missed it.

- Rule: Run continuous quality evals through the production path, segmented by server pool and hardware. Treat routing, precision and compiler changes as model changes with canary and rollback.
- Source: https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues (incidents August-September; year not captured)

## Failure modes

- Comparing self-host cost at full utilization with uncached API list price.
- Ranking engines from blog benchmarks: published vLLM, SGLang and TensorRT-LLM numbers conflict by workload and version (seen in search excerpts only).
- Cache never hits because the prompt is below the minimum, a timestamp precedes the breakpoint, or JSON key order changes; the Claude API returns no error for short prompts.
- Launching parallel agents before the first response starts, so every one misses the Claude cache.
- Reading Claude input_tokens as total input; it covers only tokens after the last breakpoint.
- OpenRouter defaults: any quantization may serve you, unsupported parameters can be ignored, data-retaining providers are allowed, and order alone is not a whitelist (https://openrouter.ai/docs/guides/routing/provider-selection).
- LiteLLM usage-based routing in production, which its docs advise against because of Redis latency; simple-shuffle is the recommended default (https://docs.litellm.ai/docs/routing).
- Load-balancing a conversation across deployments that do not share prompt caches; LiteLLM offers session_affinity for this.
- Retrying a Claude spend-cap 429, which has no retry-after header and keeps failing until access resumes (https://platform.claude.com/docs/en/api/errors).
- Assuming the SDK retries mid-stream failures: Claude streams can error after HTTP 200 and the SDK does not retry those.
- Stacking retries: the Anthropic SDK already makes up to three attempts, which multiply with gateway and application retries.
- Closed-loop load tests or warm prefix caches hiding overload latency.
- Comparing agent serving stacks on live runs whose token trajectories differ; greedy decoding does not fix this (https://arxiv.org/abs/2609.32283, abstract only).

## Skill ideas

### choose-serving-path (practitioner)

Fixes: Self-hosting on optimistic utilization, or staying on an API without checking hard constraints or caching.

- Record hard constraints first: data residency, custom weights, offline use. These can decide the matter without cost.
- Measure real traffic: input, cached and output tokens, peak-to-mean ratio, context length p50 and p99.
- Price the API with measured cache hit rate, batch discount and any committed discount.
- Compute KV capacity wall B_max for the target context, then GPUs needed at peak.
- Price self-hosting as all reserved GPU hours plus operations labor, redundancy and quality-related rework.
- Solve for break-even utilization and compare it with expected utilization, not 100%.
- Run the same task evals on both candidate models; a cheaper, worse model is not a like-for-like saving.

Done when: A one-page decision record shows break-even versus expected utilization, eval scores for both options, sensitivity to GPU price and API discount, and a trigger for revisiting.

### prompt-cache-audit (practitioner)

Fixes: Caching is configured but silently misses, or writes cost more than reads save.

- Look up the current minimum length, TTL and write/read multipliers for the exact model.
- Order the prompt: tools, system, stable references, history, then volatile content.
- Put the breakpoint on the last block identical across requests; add another when a turn adds 20 or more blocks.
- Serialize tools and JSON in a fixed order.
- Warm the cache or await the first response start before fan-out.
- Compute expected cost: write multiplier + reads x read multiplier, versus uncached calls.
- Isolate caches per tenant when sharing could leak content through timing.

Done when: An automated test sends the same prefix twice and sees cached tokens on the second call, and production logs report hit rate and net saving per route.

### benchmark-and-tune-serving (advanced)

Fixes: Flag-twiddling on misleading throughput numbers.

- State SLOs as p99 TTFT and p99 TPOT; the objective is the highest request rate that meets both.
- Compute the latency floor and KV capacity wall; drop layouts that cannot fit.
- Replay real length distributions with open-loop Poisson arrivals; warm up, and reset the cache or vary the seed.
- Sweep request rate to find the knee and include client queue time.
- Check in order: preemptions, CPU starvation, queue depth, KV usage, then batch-token budget.
- Change one setting per run and record engine version, flags and the quantization scheme that ran.
- Try quantization, then speculative decoding, then disaggregation, only against the SLO still failing.
- Re-run quality evals after any precision, engine or kernel change.

Done when: A rate-versus-p99 curve identifies the knee, the chosen config meets both SLOs with headroom at forecast peak, evals show no regression, and the run is reproducible from a recorded command.

### route-and-fallback (advanced)

Fixes: Retry storms, silent provider or quantization swaps, and fallbacks never tested.

- Classify errors: retry transient 429, 5xx and 529 with backoff, honoring retry-after and x-should-retry; never loop on spend caps or invalid requests.
- Assign retries to one layer and cap total attempts.
- Handle errors after HTTP 200 in streams explicitly, and make tool side effects idempotent before replay.
- Pin provider, quantization, parameter support and data policy at the gateway.
- Use session affinity where caches are not shared, and monitor for harm concentrated by stickiness.
- Give context-window and content-policy errors their own fallback paths.
- Evaluate every fallback model on the same task suite and log which model served each request.

Done when: Fault-injection tests for 429, 529, timeout and mid-stream error each reach the expected route within the attempt cap, and each fallback has a passing eval score.

## Best sources

- [vLLM: Optimization and Tuning](https://docs.vllm.ai/en/latest/configuration/optimization/): First-party rules on preemption, batching, parallelism and CPU sizing.
- [SGLang: Hyperparameter Tuning](https://docs.sglang.io/advanced_features/hyperparameter_tuning.html): Numeric targets tied to log lines.
- [vLLM: Benchmark CLI](https://docs.vllm.ai/en/latest/benchmarking/cli/): Load-generation semantics and cache-inflation warnings.
- [Claude prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching): Exact pricing, minimums, invalidation and concurrency rules.
- [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching): Shows how cache rules changed between model generations.
- [Give Me BF16 or Give Me Death? (arXiv 2411.02355)](https://arxiv.org/abs/2411.02355): Large quantization accuracy and cost study, ACL 2025; abstract read.
- [A postmortem of three recent issues](https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues): Evidence that serving changes can degrade quality unnoticed.
- [Defeating Nondeterminism in LLM Inference](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/): Explains and measures why temperature 0 varies.
- [Inference Economics of Enterprise Coding Agents](https://arxiv.org/html/2607.13080): Rare full-TCO comparison with stated limitations; most of the text read.

## Not found or not confirmed

- An independent, current benchmark ranking vLLM, SGLang and TensorRT-LLM on goodput under SLOs.
- A trustworthy general break-even volume. Search excerpts gave wildly different thresholds, mostly from vendors or blogs I did not open.
- A numeric QPS cutoff above which speculative decoding hurts; the vLLM docs give only qualitative ratings.
- Quantified results from AgentReplay; I read only the abstract, which has none.
- Full-paper details for DistServe and the quantization study; abstracts only.
- Peer-reviewed work dedicated to coordinated omission in LLM benchmarks.
- First-party TensorRT-LLM, llama.cpp, autoscaling and cold-start guidance: not researched.
- University course material on inference: not researched in this pass.

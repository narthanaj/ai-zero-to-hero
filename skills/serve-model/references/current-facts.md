# Current facts

Open the source live before a decision depends on a row. The vLLM pages describe the development version, so confirm flags with `--help` on the installed one. For token, cache and batch prices, read the provider's pricing page.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| Hugging Face TGI | Archived read-only 2026-03-21; README points to vLLM and SGLang, or llama.cpp and MLX for local use | https://github.com/huggingface/text-generation-inference | 2026-12-27 | 2027-06-30 |
| vLLM bench load defaults | `--request-rate inf`, `--burstiness 1.0` (Poisson), `--seed 0`, `--num-prompts 1000`, `--num-warmups 0` | https://docs.vllm.ai/en/latest/cli/bench/serve/ | 2026-12-27 | 2027-02-28 |
| vLLM bench dataset defaults | `--dataset-name random`; `--custom-output-len 256`, which overrides the file unless `-1` | https://docs.vllm.ai/en/latest/cli/bench/serve/ | 2026-12-27 | 2027-02-28 |
| vLLM bench oversampling | On by default: a file with fewer rows than `--num-prompts` is padded with random repeats; `--no-oversample` turns it off | https://github.com/vllm-project/vllm/blob/main/vllm/benchmarks/datasets/datasets.py | 2026-12-27 | 2027-02-28 |
| vLLM bench metrics | `--percentile-metrics`: `ttft`, `tpot`, `itl`, `e2el`, `client_queue_time`, `e2el_including_client_queue` (finite rates only). `--goodput`: `ttft`, `tpot`, `e2el` in ms | https://docs.vllm.ai/en/latest/cli/bench/serve/ | 2026-12-27 | 2027-02-28 |
| vLLM sweeps | `vllm bench sweep serve` resets caches between runs, repeats 3 times by default, has `--dry-run` | https://docs.vllm.ai/en/latest/benchmarking/sweeps/ | 2026-12-27 | 2027-02-28 |
| vLLM metrics | `vllm:num_preemptions`, `vllm:num_requests_waiting`, `vllm:kv_cache_usage_perc`, `vllm:request_queue_time_seconds`, `vllm:time_to_first_token_seconds`, `vllm:request_time_per_output_token_seconds`, `vllm:prefix_cache_hits`, `vllm:prefix_cache_queries` | https://docs.vllm.ai/en/latest/usage/metrics/ | 2026-12-27 | 2027-02-28 |
| vLLM batch token budget | `max_num_batched_tokens`: about 2048 favours inter-token latency; above 8192 advised for throughput | https://docs.vllm.ai/en/latest/configuration/optimization/ | 2026-12-27 | 2027-02-28 |
| vLLM GPU memory | `gpu_memory_utilization`: leave unset or raise it to reduce preemption. On CUDA and ROCm an explicit value is a hard cap | https://docs.vllm.ai/en/latest/configuration/optimization/ | 2026-12-27 | 2027-02-28 |
| vLLM CPU minimum | 2 + N physical cores for N GPUs, or 2 x (2 + N) vCPUs; more with data parallelism or several API servers | https://docs.vllm.ai/en/latest/configuration/optimization/ | 2026-12-27 | 2027-02-28 |
| vLLM strict quantization | `VLLM_STRICT_QUANT_SCHEME=1` blocks activation fallbacks such as W8A8 run as W8A16; misses some others | https://docs.vllm.ai/en/latest/features/quantization/ | 2026-12-27 | 2027-02-28 |
| vLLM API key | Covers only `/v1`, `/v2`, `/inference` and `/cohere` paths; `/invocations`, `/metrics` and others stay open | https://docs.vllm.ai/en/latest/usage/security/ | 2026-12-27 | 2027-02-28 |
| vLLM dev mode | `VLLM_SERVER_DEV_MODE=1` enables cache reset and also dangerous endpoints; never in production | https://docs.vllm.ai/en/latest/usage/security/ | 2026-12-27 | 2027-02-28 |
| vLLM prefix cache hash | `sha256` by default since v0.11; avoid the `xxhash` options with several tenants | https://docs.vllm.ai/en/latest/design/prefix_caching/ | 2026-12-27 | 2027-02-28 |
| SGLang throughput targets | Queue 100 to 2,000; token usage above 0.9; 5 to 8 GB `available_gpu_mem` just before ready; about one retraction warning a minute is fine | https://docs.sglang.io/advanced_features/hyperparameter_tuning.html | 2026-12-27 | 2027-02-28 |
| SGLang admission | `--schedule-conservativeness`: about 0.3 if usage is low with a queue; about 1.3 if retractions are frequent | https://docs.sglang.io/advanced_features/hyperparameter_tuning.html | 2026-12-27 | 2027-02-28 |
| SGLang bench cache reset | `--flush-cache` works for SGLang and vLLM; vLLM needs dev mode | https://docs.sglang.io/developer_guide/bench_serving.html | 2026-12-27 | 2027-02-28 |
| OpenRouter defaults | `allow_fallbacks` true, `require_parameters` false, `data_collection` allow, any quantization | https://openrouter.ai/docs/guides/routing/provider-selection | 2026-12-27 | 2027-03-31 |
| LiteLLM routing | `simple-shuffle` is the default and recommended; cooldown 5 s | https://docs.litellm.ai/docs/routing | 2026-12-27 | 2027-03-31 |
| LiteLLM fallback tests | Proxy ignores `mock_testing_*` from v1.85.0; direct `Router` calls still honour them. `disable_fallbacks: true` turns fallbacks off per request | https://docs.litellm.ai/docs/proxy/reliability | 2026-12-27 | 2027-03-31 |
| Claude SDK retries | Follows `x-should-retry`; otherwise retries connection errors, timeouts, 408, 409, 429 and 5xx (529 is overload). Honours `retry-after`. Does not retry errors inside a stream | https://platform.claude.com/docs/en/api/errors | 2026-12-27 | 2027-03-31 |
| Claude spend limits | Tier cap: 429 without `retry-after`, `error_code` `enforced_spend_limit_reached` on the Messages API. A limit you set: 400 (Claude Code workspace limits can return 429) | https://platform.claude.com/docs/en/api/errors | 2026-12-27 | 2027-03-31 |

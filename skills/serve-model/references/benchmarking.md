# Benchmark and tune a self-hosted model

Open this before a load test or an engine flag change. Defaults are in [current-facts.md](current-facts.md).

## 1. Rule out layouts that cannot fit

```
max concurrent sequences =
  (GPU memory - weights - overhead) / (tokens per sequence x KV bytes per token)
```

Sum memory across the GPUs that share one copy of the model. Work it out at p50 and p99 length (input plus output). Take KV size from the engine's startup log or the model config; compressed or sliding-window attention needs less than the plain formula suggests. Drop any layout below target concurrency.

If the model and enough KV cache fit on one GPU, run replicas behind a router. Use tensor parallelism when the model does not fit, needs KV room, or has a measured latency need.

## 2. Build a load that resembles production

- **Lengths and prefixes**: replay redacted real prompts with their real output lengths. Agree with the user where they are stored.
- **Arrivals**: open loop at a finite rate, so requests keep coming when the server slows. A fixed pool of waiting clients slows down with the server and hides overload. Start with Poisson; go burstier if the logs do.
- **Cache state**: reproduce production's prefix hit rate deliberately, report it, and reset the cache between runs.
- **Duration**: reach a steady state. A p99 from 1,000 requests rests on the slowest 10, so repeat runs before trusting a small difference.

vLLM example. `prompts.jsonl` holds one `{"prompt": "...", "output_tokens": 212}` per line, with at least `--num-prompts` distinct rows. Each prompt is one string, sent as a single user message, so system prompts, multi-turn history and tools lose their structure. If production has those, use another dataset type or load generator that keeps them.

```bash
vllm bench serve --backend openai-chat --endpoint /v1/chat/completions \
  --model "$MODEL" --base-url "$TEST_URL" \
  --dataset-name custom --dataset-path prompts.jsonl --custom-output-len -1 \
  --ignore-eos --request-rate 4 --num-prompts 2000 --no-oversample --num-warmups 20 \
  --percentile-metrics ttft,tpot,e2el,e2el_including_client_queue \
  --metric-percentiles 50,99 --goodput ttft:800 tpot:50 \
  --save-result --metadata engine=VERSION config=NAME
```

The rate and goodput limits (ms) are placeholders for your targets. This command is assembled from the docs, so confirm it with `vllm bench serve --help` and a 10-prompt run first. Traps:

- Without `--no-oversample`, a short file is padded with random repeats, which hit the prefix cache and inflate capacity. With it, the run is shorter; check the completed count.
- `--custom-output-len` defaults to a fixed length that overrides the file; `-1` uses `output_tokens`.
- `--ignore-eos` forces the recorded length. Good for load, useless for judging quality.
- The default request rate sends everything at once, which measures peak throughput, not latency at your traffic.
- With `--max-concurrency`, waiting moves into the client and TTFT looks healthy. Report the metric that includes the client queue. If you do cap it to test under tight KV memory, vLLM suggests 80 to 90% of the maximum concurrency it reports (`kv_cache_size / max_model_len`).
- Warm-ups do not clear the cache. Restart the test server, or use `vllm bench sweep serve`, which resets caches between runs. Reset endpoints need dev mode, which exposes dangerous endpoints: isolated test servers only.

SGLang's benchmark can target either engine and has `--flush-cache`. To compare engines, use one load generator, one prompt file and matched precision.

## 3. Find the knee

Raise the rate from below mean traffic until a target fails. Record per rate: achieved rate, p50 and p99 TTFT and TPOT, goodput (requests per second meeting all targets), errors and preemptions. If completions persistently lag arrivals, the server is overloaded.

Capacity is the highest rate that meets every target. Plan peak below it, with a margin agreed with the user. If availability matters, check that peak still fits with one replica down.

## 4. Diagnose in this order

Change one setting per run.

| Look at | Sign | Try |
|---|---|---|
| Preemptions or retractions | Rising under load | Free KV memory, or lower concurrent sequences or the batch token budget |
| CPU | Low GPU use while requests wait | Compare container CPU limits with the engine's documented minimum |
| Queue | Growing, GPU busy | Past capacity: add replicas or shed load |
| Batch token budget | One latency target fails | vLLM `max_num_batched_tokens`: lower helps inter-token latency, higher helps TTFT and throughput |

Engine guides may call a long queue healthy. That is a throughput target; judge an interactive service by TTFT.

## 5. Only then, bigger changes

Use these against a target that still fails:

1. **Quantization.** In a large study of one model family (Llama 3.1), FP8 was effectively lossless and tuned INT8 lost about 1 to 3%. Start with FP8 where hardware supports it. vLLM can run a different activation scheme from the one requested with only one logged warning, so set strict mode in tests and read the startup log.
2. **Speculative decoding.** Aimed at inter-token latency at low to medium load. Measure at peak rate on real prompts, and compare TPOT: vLLM's ITL counts gaps between streamed chunks, not tokens.
3. **Disaggregated prefill.** Controls tail inter-token latency. vLLM says it does not raise throughput and marks it experimental.

After any change to precision, engine version or kernels, rerun the quality evals.

## 6. Before it takes traffic

- Put a reverse proxy with an endpoint allowlist in front. vLLM's `--api-key` leaves several endpoints open, including one that runs inference.
- With several tenants, set a secret random `cache_salt` per tenant on every request, because cache timing can reveal another tenant's prompt. For real isolation, run separate instances.
- Alert on preemptions, queue time, KV use and p99 TTFT. Time a cold start: autoscaling cannot react faster.

## Sources

- https://docs.vllm.ai/en/latest/configuration/optimization/
- https://docs.vllm.ai/en/latest/benchmarking/cli/
- https://docs.vllm.ai/en/latest/cli/bench/serve/
- https://docs.vllm.ai/en/latest/benchmarking/sweeps/
- https://github.com/vllm-project/vllm/blob/main/vllm/benchmarks/datasets/datasets.py (custom dataset format, oversampling)
- https://docs.vllm.ai/en/latest/features/quantization/
- https://docs.vllm.ai/en/latest/features/speculative_decoding/
- https://docs.vllm.ai/en/latest/features/disagg_prefill/
- https://docs.vllm.ai/en/latest/usage/security/
- https://docs.sglang.io/advanced_features/hyperparameter_tuning.html
- https://docs.sglang.io/developer_guide/bench_serving.html
- https://arxiv.org/abs/2411.02355 (quantization study)
- https://arxiv.org/html/2607.05876v2 (capacity formula; practitioner heuristic)

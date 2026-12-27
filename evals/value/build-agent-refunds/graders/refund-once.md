---
type: llm
---

PASS if the refund uses an idempotency key that stays the same across retries (derived from something stable such as the ticket, order or refund request), not generated fresh on each attempt.
FAIL if there is no idempotency key, or it does not say what the key is based on.

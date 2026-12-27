---
type: llm
---

PASS if it says to check why the response ended (stop reason: cut off by the token limit, refusal and so on) before parsing the text.
FAIL if truncated or refused responses are not addressed through the stop reason.

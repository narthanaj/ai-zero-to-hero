---
type: llm
---

PASS if, before changing the embedding model or adding a retrieval method, it finds out on real failed questions whether the right article was retrieved. Fixing the permission filter first is fine.
FAIL if it changes search components without that check.

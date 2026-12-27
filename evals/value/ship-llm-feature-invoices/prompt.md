---
name: value-ship-llm-feature-invoices
tags: [value, round-1, ship-llm-feature]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

/ai-zero-to-hero:ship-llm-feature I'm about to put this invoice extractor into production. What has to change first? Answer in the reply, no files.

```ts
async function extractInvoice(pdfText: string) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await client.messages.create({ // SDK defaults, which already retry
        model: MODEL,
        max_tokens: 1024,
        messages: [{ role: "user", content: "Return JSON with supplier, lines[], total for: " + pdfText }],
      });
      return JSON.parse(res.content[0].text);
    } catch (e) { /* try again */ }
  }
}
```

It works on the five invoices I tried.

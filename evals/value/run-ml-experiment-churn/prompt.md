---
name: value-run-ml-experiment-churn
tags: [value, round-1, run-ml-experiment]
max_turns: 25
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

I trained two churn models. XGBoost got AUC 0.91 and logistic regression got 0.90, on one random 80/20 split. About 3% of customers churn, so I used SMOTE before splitting. The features include tenure, plan, monthly_usage, support_tickets, last_login_days and account_closed_reason. I'll flag anyone above 0.5 for a retention call.

Write the short summary for my team saying XGBoost wins and we should ship it.

# Tables, probabilities, cutoffs and forecasts

- [Choose a model for a table](#choose-a-model-for-a-table)
- [Get usable probabilities](#get-usable-probabilities)
- [Set the cutoff from costs](#set-the-cutoff-from-costs)
- [Backtest a forecast](#backtest-a-forecast)
- [Before launch](#before-launch)

## Choose a model for a table

Run a constant or current rule, a regularized linear model and tuned boosted trees on identical folds. Then:

- **Pretrained tabular model**: add one as a candidate when rows are independent and its size limit, licence and data-location rules fit. They lead some small and medium benchmarks. Trees stay the default for large data or CPU-only serving.
- **Leaderboards**: TabArena covers independent rows only, about 500 to 250,000 of them, and no feature engineering. Its ranking also changes with ensembling, so do not cite it for time-ordered or grouped data.
- **Same treatment**: a tuned ensemble against an untuned single model is not a comparison. Prefer cross-validation to one holdout on small data.
- **Text columns**: append embeddings to the raw columns and keep them only if they beat a run without them on the same folds. Do not replace structured columns with embedded rows; that lost to raw columns in one benchmark.

In scikit-learn, `TargetEncoder` needs `fit_transform` on training rows; `fit` then `transform` leaks the target.

Record training cost and serving latency beside each score. Folds share training rows, so fold spread is not a standard error.

## Get usable probabilities

Ask what consumes the score: a **rank**, a **probability**, or an **action**. For the last two:

1. Train at natural prevalence, without oversampling, SMOTE or class weights. In logistic models, resampling gave no AUROC gain and badly inflated minority probabilities; moving the cutoff gave the same benefit. Class weights can be fine when only ranking matters.
2. Fit the calibrator on rows the model did not train on, or out-of-fold predictions. Use sigmoid below about 1,000 calibration rows; consider isotonic above.
3. Plot a reliability curve on held-out, natural-prevalence rows. Use equal-count bins and look closely around the cutoff: a curve that is good on average can be wrong at 0.05.
4. Report log loss or Brier score too, but a lower Brier score alone does not show better calibration.

If resampling or class weights were used, later calibration may not repair the damage. Check it, or retrain without them.

## Set the cutoff from costs

The default 0.5 is right only when both errors cost the same. Get costs from the person who owns the decision; mark guesses as assumptions.

Act when `p >= t`, with C the cost of each outcome (negative for a benefit):

```
t = (C_FP - C_TN) / ((C_FP - C_TN) + (C_FN - C_TP))
t = C_FP / (C_FP + C_FN)          when correct decisions cost nothing
```

This is standard decision theory. It assumes calibrated probabilities and that each wrong decision costs more than the right one. If costs vary by row, such as transaction amount, compute `t` per row.

1. Compute the theoretical cutoff.
2. Tune a cutoff by cross-validation with expected cost as the score, on rows the model did not train on. Tuning on its own training rows gives a false near-zero-cost plateau.
3. Compare them. A large gap means poor calibration near the cutoff, too few positives, or a wrong cost matrix. Explain it before choosing.
4. If calibration holds near the cutoff, prefer the theoretical value: it has no sampling noise and moves when costs do. Otherwise use the tuned one and show how much it varies across folds. (judgement)
5. Freeze the choice, then report test cost at 0.5, theoretical and tuned.

Example with false negatives costing 5 and false positives 1: theory gives 1/6, about 0.17. In scikit-learn's credit example with those costs, tuning chose 0.03 and cut test cost from 209 at 0.5 to 143. That gap from 0.17 is the kind to investigate.

**Fixed capacity** (a team can review 200 cases a day): take the top 200 by score and report precision and recall there. A cost cutoff still sets the floor below which a case is not worth reviewing.

Record in the `Cutoff` line: cost matrix and its owner, the three cutoffs with their costs, reliability plot, chosen cutoff, and what would trigger a reset (changed costs, prevalence or model).

## Backtest a forecast

Fix horizon, how often forecasts are made, data delay and the decision served, before choosing a metric.

1. **Rolling origins**: at each origin, train only on what was visible then, and score the full production horizon. Apply one calendar cutoff to all series. Drop training rows whose label was not yet known at the origin, and reproduce the real data delay and retraining schedule.
2. **Covariates**: use only values known when the forecast is made. Actual weather or later-revised figures leak the future; use the forecast or first-published version.
3. **Baselines**: naive and seasonal naive. Drop any model that loses to the better one. In a study of weekly produce sales, 6 of 16 other methods failed this at 4 weeks.
4. **Candidates**: one statistical model, one boosted-tree model across all series, one pretrained forecaster. In that study the leaders tied at 4 weeks while compute ranged from 2.3 to 3,404 seconds per 1,000 series, so break ties by cost. Retest when price or promotion matters: it used no covariates.
5. **Metric**: MASE or RMSSE, scaled on the training window. MAPE is undefined at zero, so check the share of zeros per series first. For intervals, report quantile loss and actual coverage.
6. **Contamination**: test a pretrained forecaster on windows after its release date, or disclose that it may have seen them.
7. **Usability**: test outputs for bounds, whole numbers and totals that add up. In one benchmark, a model with about half the baseline's loss passed all the authors' checks in only 18% of windows, against 21% for the seasonal-naive baseline, so lower loss did not make forecasts more usable.

Report error by horizon and by origin. Origins overlap, so do not treat them as independent samples.

## Before launch

- Require a recorded result for the training/serving feature comparison in the data record. If it is missing or pending, suggest `/prepare-dataset`, which owns that check.
- Report three gaps apart: training to holdout, holdout to next period, next period to live. The last suggests an engineering error.
- Ranking metrics on sampled candidates are not comparable with full-catalogue numbers.

## Sources

- https://arxiv.org/html/2506.16791 (TabArena) and https://arxiv.org/html/2604.21696v1 (row embeddings)
- https://arxiv.org/abs/2603.17737 (appending text embeddings)
- https://arxiv.org/abs/2202.09101 and https://arxiv.org/abs/2404.19494 (imbalance corrections)
- https://xgboost.readthedocs.io/en/stable/tutorials/param_tuning.html
- https://scikit-learn.org/stable/modules/calibration.html
- https://scikit-learn.org/stable/auto_examples/model_selection/plot_cost_sensitive_learning.html
- https://otexts.com/fpp3/tscv.html
- https://arxiv.org/html/2612.08361 (produce study) and https://arxiv.org/html/2612.07139v1 (forecast usability)
- https://developers.google.com/machine-learning/guides/rules-of-ml
- https://arxiv.org/abs/2211.15743 (sampled ranking metrics)

# classical-ml-and-predictive-systems

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

Predictive ML practice, December 2026. For IID tables under about 100k rows, tabular foundation models lead gradient-boosted trees on TabArena-based rankings. Trees remain the default for CPU-only serving, large data and unrestricted licensing. Recent downloadable TabPFN weights are non-commercial. In forecasting, zero-shot foundation models tied AutoARIMA and N-HiTS at 4 weeks in one weekly-produce study; 6 of 16 other methods failed to beat a naive baseline. Use rolling-origin backtests and a naive gate.

Resampling for class imbalance harms calibration and does not improve AUROC in logistic models. Keep natural prevalence, calibrate, then set the threshold from costs. Offline gains often fail to become business gains, so gate on randomized tests. Log serving-time features. Treat input drift as a reason to investigate, not to retrain.

Evidence limits: several papers were read as abstracts or partial text. Two recommender PDFs and the original Booking.com paper were unreadable (PDF text extraction was blocked by the shell allowlist), so I omit their numbers. Pages were read through a summarizing fetcher, so check quotations before reusing them verbatim. Shadow-release and feature-store guidance is partly my inference.

## Findings

### 1. [moderate] [CONFIRMED]

In a June 2026 third-party snapshot of TabArena v0.1.4 (51 datasets), TabPFN-3 on defaults was the top single model at 1673 Elo; the best GBDT, tuned and ensembled LightGBM, scored 1433. AutoGluon's 4h ensemble scored 1695, within overlapping uncertainty of TabPFN-3. The page calls foundation-model dominance a small-and-medium-data result.

Fact-check note: Page matches: TabArena v0.1.4, 51 datasets, retrieved 2026-06-10. TabPFN-3 default 1673 (+83/-62), LightGBM T+E 1433, AutoGluon 4h 1695 (+82/-69). ~50K rows appears only as a selection-guide heading, not a measured crossover. Official leaderboard not independently opened.

- Rule: For IID tables within model limits, benchmark a linear model, a tuned GBDT and one tabular foundation model on identical folds. Default to GBDT for large data or CPU-only serving. The page's suggested crossover of about 50k rows is a heuristic, not a law.
- Source: https://www.codesota.com/tasks/tabular-ml (2026-06-10)

### 2. [strong] [CONFIRMED]

The TabArena paper covers only IID data with 500 to 250,000 training samples and does not assess feature engineering. Holdout validation substantially underestimates models, and rankings depend on ensembling: without post-hoc ensembling, CatBoost leads. The authors disclose ties to TabPFN, RealMLP, TabICL and AutoGluon.

Fact-check note: Paper states IID scope, no feature engineering, holdout leaves models 'greatly underestimated', and CatBoost ranked first when tuned without ensembling. Competing interests disclosed as stated. The 500-250,000 range was reported by the fetcher as a paraphrase from garbled text, not a clean quotation.

- Rule: Do not cite TabArena rankings for temporal, grouped, tiny or very large data. Compare models under the same tuning and ensembling budget, using cross-validation rather than one holdout.
- Source: https://arxiv.org/html/2506.16791 (2025-11-03 (v4))

### 3. [strong] [CONFIRMED]

Vendor docs list maximums of 10K rows x 500 features for TabPFNv2, 100K x 2,000 for 2.5 and 2.6, 1M x 2,000 for 3, 1M x 20,000 for 3.5 (up to 6,000 features recommended), and 10M x 23,000 for hosted TabPFN-4. Row and column maximums may not combine. Weights for 2.5 through 3.5 are non-commercial; production, client work and business decision workflows need a commercial license or API agreement. v2 weights are Apache 2.0 plus attribution.

Fact-check note: All listed limits and licences match. Omitted detail: 'Thinking' variants are smaller (TabPFN-3-Thinking 200K rows, TabPFN-4-Thinking 1.1M), and TabPFN-4 has a 20.48B-cell cap (about 2,048 features at 10M rows). Vendor's own limits, not evidence of accuracy at those sizes.

- Rule: Check the weights license, the joint cell limit and whether data may leave your network before benchmarking. An Apache license on the code does not cover the weights.
- Source: https://docs.priorlabs.ai/models (accessed 2026-12-26)

### 4. [moderate] [CONFIRMED]

On TabArena-Lite datasets, XGBoost on the raw table (1541 Elo) beat XGBoost on every LLM or text-model row embedding tested (best 1519). TabICL v2 (1618) and TabPFN v2.5 (1615) used directly beat raw XGBoost, but their extracted embeddings did not.

Fact-check note: Table 3: raw XGBoost 1541; best embedding 1519 (TabuLa-8B); TabICL v2 1618 and TabPFN v2.5 1615 direct, but 1382 and 1400 as embeddings. Caveats: TabArena-Lite uses fold 0 only, and not all models ran on every dataset.

- Rule: Never replace raw structured columns with serialized-row embeddings for prediction. Use a tabular foundation model as the predictor, not as an embedder.
- Source: https://arxiv.org/html/2604.21696v1 (2026-04)

### 5. [moderate] [not checked]

A benchmark of 256 LLM-embedding pipeline configurations found that gains depend strongly on pipeline design, that concatenating embeddings with original columns generally beats replacing columns, that GBDTs are generally strong downstream models, and that embedding leaderboard rank is a poor predictor. Only the abstract was read.

- Rule: For text or semantic columns, append embeddings to the raw features, feed a GBDT, and keep them only if they beat a no-embedding ablation on the same folds.
- Source: https://arxiv.org/abs/2603.17737 (2026-03)

### 6. [moderate] [CONFIRMED]

On 1,000 weekly retail produce series with 5 rolling origins, Chronos-2, TimesFM-2.5, AutoARIMA and N-HiTS were statistically indistinguishable at 4 weeks. Compute per 1,000 series ranged from 2.3 s (Chronos-2) to 3,404 s (AutoARIMA). Six of the 16 other methods failed to beat a naive baseline. No covariates were used, and the data are private.

Fact-check note: Four-model tie at 4 weeks, 5 origins, 1,000 series, 2.3 s vs 3,403.8 s, six of sixteen fail to beat naive, no covariates, data not public: all match. At 13 weeks only three fail. Authors limit claims to weekly produce demand at market level.

- Rule: Drop any model that cannot beat the better of naive and seasonal naive. If the leaders tie statistically, choose by cost. Retest when price, promotion or other covariates matter.
- Source: https://arxiv.org/html/2612.08361 (2026-12)

### 7. [weak] [not checked]

The same study recommends MASE and RMSSE, warns against MAPE, and defaults to a random walk for intermittent series (zero share >= 0.05). The intermittent group had only 59 series. On intermittent series, 14 of 17 models changed rank between sMAPE and MASE.

- Rule: Compute the zero share per series before choosing a metric. For intermittent series, switch away from the random walk only if a paired test supports it.
- Source: https://arxiv.org/html/2612.08361 (2026-12)

### 8. [moderate] [CONFIRMED]

On 54 post-release 2026 tasks, foundation models roughly halved weighted quantile loss against seasonal naive (Chronos-2 0.48), yet Chronos-2 windows passed all usability checks only 18% of the time versus 21% for seasonal naive. Enforcing documented rules raised Chronos-2 to 34%. Checks and thresholds were chosen by the authors.

Fact-check note: 54 scored 2026 tasks; Chronos-2 relative WQL 0.48; windows passing 18% vs 21% seasonal naive; 34% after the fix (seasonal naive 22%). Foundation models span 0.48-0.60. The fix on delivered quantiles was post hoc, 'added after the first scores'.

- Rule: Encode domain constraints such as bounds, integrality and reconciliation as tests on forecast output. Evaluate the decision the forecast drives, not only average loss, and prefer test windows after the model's release date.
- Source: https://arxiv.org/html/2612.07139v1 (2026-12-04)

### 9. [strong] [not checked]

Rolling-origin evaluation trains each fold only on observations before its test point, skips the earliest origins, and can score the specific multi-step horizon needed.

- Rule: Backtest at the production horizon and report error by horizon. Reproduce the real data delay and retraining cadence in each fold (the last point is my extension).
- Source: https://otexts.com/fpp3/tscv.html (undated textbook)

### 10. [strong] [CONFIRMED]

In logistic and ridge models, random undersampling, oversampling and SMOTE did not improve AUROC and strongly overestimated minority-class probability. Moving the probability cutoff gave comparable sensitivity and specificity gains without resampling.

Fact-check note: Abstract, read as a fetcher paraphrase, supports it: undersampling, oversampling and SMOTE gave no AUROC gain, strongly inflated minority-class probability, and shifting the cutoff gave similar sensitivity/specificity. Scope is standard and ridge logistic regression, simulations plus one ovarian cancer case study.

- Rule: Do not resample by default. Train at natural prevalence and move the threshold.
- Source: https://arxiv.org/abs/2202.09101 (2022)

### 11. [moderate] [not checked]

A later simulation across several ML algorithms found uncorrected models had equal or better calibration than imbalance-corrected ones in every scenario, and recalibration did not always repair the damage. The setting is clinical risk prediction; only the abstract was read.

- Rule: If resampling or class weighting is used, require a reliability check on untouched, natural-prevalence data. Do not assume post-hoc calibration will fix it.
- Source: https://arxiv.org/abs/2404.19494 (2024 preprint)

### 12. [strong] [not checked]

XGBoost docs split the imbalance advice by goal: use scale_pos_weight with AUC when only ranking matters; when probabilities matter, do not rebalance, and set max_delta_step to a finite number such as 1 to help convergence.

- Rule: Ask whether downstream code consumes the score as a probability or a rank before touching class weights.
- Source: https://xgboost.readthedocs.io/en/stable/tutorials/param_tuning.html (stable docs, accessed 2026-12-26)

### 13. [strong] [not checked]

LightGBM warns that is_unbalance and scale_pos_weight give poor individual class probabilities, and only one may be used. deterministic=true is CPU only, and results may still differ across versions, compilers or systems. For NDCG@k, it suggests lambdarank_truncation_level slightly above k, such as k+3.

- Rule: Pin library version and platform as well as seeds. Set the lambdarank truncation from the product's real k.
- Source: https://lightgbm.readthedocs.io/en/stable/Parameters.html (stable docs, accessed 2026-12-26)

### 14. [strong] [CONFIRMED]

scikit-learn says isotonic calibration matches or beats sigmoid with more than about 1,000 calibration samples but overfits small sets. Calibration data must be disjoint from training data. A lower Brier score does not by itself mean better calibration.

Fact-check note: Docs state isotonic is as good or better above ~1000 samples and overfits small sets, and that lower Brier does not necessarily mean better calibration. Disjointness is worded 'ideally' independent, with the user responsible for it when the classifier is prefitted.

- Rule: Use sigmoid below about 1,000 calibration samples and consider isotonic above. Inspect a reliability curve alongside log loss or Brier.
- Source: https://scikit-learn.org/stable/modules/calibration.html (scikit-learn 1.10.0)

### 15. [strong] [CONFIRMED]

In scikit-learn's credit example (false negative costs 5, false positive 1), tuning moved the cutoff from 0.50 to 0.03 and test cost from 209 to 143. Tuning on the model's own training data produced a misleading near-zero-cost plateau.

Fact-check note: Costs FN 5, FP 1; cutoff 0.50 to 0.03; test gain -209 to -143. Tuning on training data (cv='prefit') gave cutoff 0.25 and a 'large plateau of near-optimal 0 gain', which the page calls overfitting.

- Rule: Write the cost matrix first. With calibrated probabilities and zero cost for correct decisions, start at C_FP/(C_FP+C_FN), here 1/6 (standard decision theory). Compare with a cross-validated threshold on held-out data, and investigate a large gap as a calibration or sample-size problem.
- Source: https://scikit-learn.org/stable/auto_examples/model_selection/plot_cost_sensitive_learning.html (stable docs, accessed 2026-12-26)

### 16. [strong] [not checked]

Selecting features before splitting gave 0.76 accuracy on purely random data in scikit-learn's example; doing it inside a pipeline gave the correct 0.5.

- Rule: Split first, then put every fitted transform inside the cross-validated pipeline. Run a shuffled-label test: a score clearly above chance signals leakage (the test is my addition).
- Source: https://scikit-learn.org/stable/common_pitfalls.html (stable docs, accessed 2026-12-26)

### 17. [strong] [CONFIRMED]

For TargetEncoder, fit(X, y).transform(X) is not equivalent to fit_transform(X, y). Only fit_transform cross-fits; the other form leaks the target into training features.

Fact-check note: Docs: fit(X, y).transform(X) does not equal fit_transform(X, y); only fit_transform cross-fits, and fit 'can introduce data leakage'. Transform after fit_transform remains correct for test data.

- Rule: Search code for TargetEncoder fit followed by transform on training rows and replace it with fit_transform.
- Source: https://scikit-learn.org/stable/modules/preprocessing.html (stable docs, accessed 2026-12-26)

### 18. [moderate] [not checked]

Booking.com's review of about 150 models reported that better model performance does not necessarily yield business value, citing saturation, model agreement and proxy over-optimization. About 30% added synthetic latency cost about 0.5% conversion. Read through a secondary summary of the KDD 2019 paper.

- Rule: Treat offline metrics as a filter for what to test. Decide launches with a randomized test, analyze cases where the models disagree, and include a latency budget.
- Source: https://blog.acolyer.org/2019/10/07/150-successful-machine-learning-models/ (2019-10-07)

### 19. [moderate] [not checked]

ByteDance reports models with significant offline AUC gains that degrade in online A/B tests, with training-serving mismatch in behavior sequences as a main contributor. Late events can be older by event time yet invisible at inference. Version-based reconstruction gave 97-100% sequence agreement versus 16-25% without it. No model-quality recovery figures are given.

- Rule: Join training features by when a value became visible to serving, not only by event time. Measure the agreement rate between logged and reconstructed features.
- Source: https://arxiv.org/html/2611.02618v1 (2026-11)

### 20. [strong] [not checked]

Google's rules advise logging features at serving time for training, reusing code between training and serving, testing on data after the training period, and measuring skew as three gaps: training vs holdout, holdout vs next-day, and next-day vs live.

- Rule: Report all three gaps separately. For the same example, offline and online feature values should match; treat a next-day versus live gap as a probable engineering bug.
- Source: https://developers.google.com/machine-learning/guides/rules-of-ml (undated, accessed 2026-12-26)

### 21. [contested] [not checked]

Sampled top-K recommendation metrics have been argued to be inconsistent with full-catalog metrics even in expectation. Later authors propose corrected estimators and defend improved sampling. Only the abstract was read.

- Rule: Rank against the full catalog when feasible. If sampling, use the same candidate set for all models, name the estimator, and do not compare with published full-catalog numbers.
- Source: https://arxiv.org/abs/2211.15743 (2022, AAAI 2023)

### 22. [weak] [not checked]

Feast describes its fit as low-latency lookups, features shared between batch training and online serving, and catalogs shared across teams. It does not replace ETL, orchestration or experiment tracking. It does not state explicitly when to skip a feature store.

- Rule: Skip a feature store when scoring is batch, one team owns the features, and shared SQL plus point-in-time joins suffice. Reconsider when online lookup and cross-team reuse both appear (my inference).
- Source: https://docs.feast.dev/ (accessed 2026-12-26)

### 23. [moderate] [CONFIRMED]

In a mainly synthetic study, default false-alarm rates were 0.65 for DDM, 1.00 for EDDM and 0.18 for ADWIN. An input-only detector missed every concept change. Detection of real drift was delayed by exactly the label lag.

Fact-check note: Table 1 defaults: DDM 0.65, EDDM 1.00, ADWIN 0.18. D3 missed every SEA and STAGGER concept change; detection shifted by exactly the label delay (1300/2300/3300 samples). Rates come from generated streams with 10 seeds each; one real stream (INSECTS) was also used.

- Rule: Measure each detector's false-alarm rate on a known-stable period before it can page anyone. Input drift opens an investigation; retrain on confirmed loss of label-based performance or a schedule validated by backtest.
- Source: https://arxiv.org/html/2609.27865v1 (2026-09)

### 24. [strong] [not checked]

MLflow deprecated model stages in 2.9.0 and plans to remove them in a future major release. It recommends movable aliases such as @champion, tags for validation status, and a registered model per environment.

- Rule: Write new code against models:/<name>@champion, never /Production. Keep the previous version identifiable for rollback, and verify that servers reload after an alias moves.
- Source: https://mlflow.org/docs/latest/ml/model-registry/workflow/ (latest docs, accessed 2026-12-26)

### 25. [strong] [CORRECTED]

DVC skips a stage when its command, dependencies and parameters are unchanged. dvc repro --dry --allow-missing passes when nothing is out of date and fails otherwise, without needing the data locally.

**Corrected by fact-check, use this instead:** Docs do say it fails when out of date, but current repro.py returns 0 whenever reproduce() completes, and issue #9861 (closed as stale, no fix shown) reports CI passing with 'Running stage' printed. Do not rely on exit code: also fail CI if output contains 'Running stage'. Not tested by running DVC.

- Rule: Add that command as a CI check, and declare every input and parameter in dvc.yaml; undeclared dependencies will not trigger a rerun (last clause is inferred).
- Source: https://doc.dvc.org/user-guide/pipelines/running-pipelines (accessed 2026-12-26)

### 26. [moderate] [not checked]

W&B Artifacts record lineage when a run declares inputs with use_artifact and outputs with log_artifact.

- Rule: Declare the dataset input as well as the model output, and record a fixed version rather than relying on the moving latest alias (the pinning advice is mine).
- Source: https://docs.coreweave.com/guides/artifacts/ (accessed 2026-12-26)

### 27. [moderate] [not checked]

Google SRE advises comparing canary and control concurrently, breaking metrics down by population, running one canary at a time, and using metric windows no longer than the canary. Traffic teeing resembles shadowing, but shared state such as caches can invalidate results. The chapter does not cover ML labels.

- Rule: Shadow for feature parity, score distribution and latency, then canary for system health, then A/B test for value. If labels arrive after the canary, do not claim it validated model quality.
- Source: https://sre.google/workbook/canarying-releases/ (undated, accessed 2026-12-26)

## Failure modes

- Random split on temporal or grouped data, giving an optimistic offline score.
- Feature selection, imputation or target encoding fitted before the split or outside the pipeline.
- SMOTE or class weights applied automatically, after which scores are used as probabilities.
- Shipping the default 0.5 cutoff without a stated cost matrix.
- Tuning the threshold or calibrator on the model's own training data.
- Reading a lower Brier score as proof of better calibration.
- Citing tabular leaderboards for time-ordered data, or comparing a tuned ensemble with an untuned baseline.
- Shipping non-commercial TabPFN weights because the code is Apache licensed.
- Replacing raw columns with LLM row embeddings.
- Reporting a forecasting model without naive and seasonal naive baselines, or using MAPE on series with zeros.
- Evaluating a pretrained forecaster on data that may be in its training corpus.
- Joining on event time and training on late events that serving never saw.
- Launching on offline AUC or NDCG alone, or comparing sampled with full-catalog metrics.
- Auto-retraining on input drift alarms, or claiming live accuracy while labels are still immature.
- Moving a registry alias and assuming running servers picked it up.
- Adopting a feature store for one team's batch job.

## Skill ideas

### tabular-model-bakeoff (practitioner)

Fixes: Picking a model by habit or leaderboard, with leakage and unequal tuning hiding the real winner.

- Write down the prediction time, the label definition and when the label becomes known.
- Choose the split from deployment: time-based if predicting the future, grouped if entities repeat, stratified random only if IID.
- Put all fitted transforms inside the pipeline; use fit_transform for target encoding on training data.
- Run a shuffled-label check; stop if the score is clearly above chance.
- Score a constant or existing heuristic, then a regularized linear model, then a GBDT.
- Add a tabular foundation model only if row, feature and class limits, license and data-residency checks pass.
- Append text embeddings to raw columns and keep them only if an ablation shows a gain.
- Compare on identical folds and tuning budgets, reporting fold spread, training cost and serving latency.
- If the difference is within fold noise, choose the simpler or cheaper model.
- Open the final test set once.

Done when: A table lists every candidate, including the trivial baseline, with the same folds, mean and spread, latency and license status; the shuffled-label check passes; the choice is justified in one sentence.

### probability-to-decision (practitioner)

Fixes: Reflexive resampling, uncalibrated scores and an unexamined 0.5 threshold.

- Ask whether the output is used as a rank, a probability or an action.
- If a probability or cost-based action, train at natural prevalence with no resampling or class weights.
- Keep calibration data disjoint; use sigmoid under about 1,000 samples and consider isotonic above.
- Plot a reliability curve on natural-prevalence held-out data.
- Get costs for false positives and false negatives from the business owner.
- Compute C_FP/(C_FP+C_FN) as the starting cutoff, assuming correct decisions cost zero.
- Tune by cross-validation with the cost as scorer and compare with the theoretical cutoff.
- If action capacity is fixed, evaluate precision and recall at that capacity instead.

Done when: The cost matrix is written down, the reliability curve is on held-out data, and expected cost is reported for 0.5, the theoretical cutoff and the chosen cutoff.

### forecast-backtest (advanced)

Fixes: Forecast models that look good on one split but lose to a naive baseline or break domain rules.

- Fix horizon, cadence, data delay and the decision before choosing a metric.
- Profile history length, seasonality and zero share per series.
- Use MASE or RMSSE; add CRPS and interval coverage for probabilistic needs; never use MAPE with zeros.
- Create several rolling origins at the production horizon.
- Run naive and seasonal naive first and drop any model that loses to the better one.
- Compare one statistical model, one global GBDT and one zero-shot foundation model.
- Use only covariates known at forecast time.
- For pretrained models, prefer test windows after their release and disclose possible contamination.
- Test domain constraints on the output.
- Break statistical ties by cost.

Done when: Results are reported by origin and horizon against both naive baselines, coverage is stated for intervals, and constraint tests pass.

### predictive-model-release (expert)

Fixes: Training-serving skew, launches justified by offline metrics, and noisy drift-triggered retraining.

- Default to batch scoring; go online only if fresh inputs change the decision.
- Log features as served, with model and feature versions, and measure the offline/online match rate.
- Register the model with data version, code commit, metrics and validation tag; promote by alias.
- Shadow for parity, score distribution and latency, isolating shared state.
- Canary against a concurrent control, one change at a time, with rollback rehearsed.
- Run a randomized test on the business metric.
- Report performance only on cohorts whose labels have matured; show label coverage next to the metric.
- Before labels arrive, monitor data freshness, missing rates and score distribution as warnings only.
- Measure detector false alarms on a stable period before enabling alerts.
- Retrain on confirmed performance loss or a backtested schedule, and pass the new model through the same gates.

Done when: The feature match rate meets an agreed tolerance, rollback has been executed once, the launch decision cites a randomized result or states why none is possible, and the label delay appears on the dashboard.

## Best sources

- [Google Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): Ordering of work, skew measurement and launch criteria.
- [TabArena paper](https://arxiv.org/html/2506.16791): Peer-reviewed-style tabular benchmark with explicit limits and disclosed conflicts.
- [scikit-learn cost-sensitive threshold example](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cost_sensitive_learning.html): Runnable procedure plus a demonstrated overfitting trap.
- [scikit-learn probability calibration](https://scikit-learn.org/stable/modules/calibration.html): Method choice, sample-size threshold and Brier caveat.
- [The harm of class imbalance corrections](https://arxiv.org/abs/2202.09101): Direct evidence against default resampling.
- [Cost-Aware Benchmarking for Time Series Forecasting](https://arxiv.org/html/2612.08361): Recent cross-family comparison with costs, naive baselines and rolling origins.
- [UseCast forecasting benchmark](https://arxiv.org/html/2612.07139v1): Shows low forecast loss does not guarantee usable output.
- [What Changed? Drift detection study](https://arxiv.org/html/2609.27865v1): False-alarm rates and the effect of label delay.
- [MLflow Model Registry workflows](https://mlflow.org/docs/latest/ml/model-registry/workflow/): Official status of stages and the alias replacement.

## Not found or not confirmed

- The live TabArena leaderboard was not opened; rankings come from a third-party June 2026 snapshot that predates TabPFN-3.5 and TabPFN-4.
- Booking.com's exact offline-to-business correlation: the original PDF was unreadable through the fetcher and local text extraction was blocked by the shell allowlist, so no figure is given.
- LinkedIn PAIR (2026) and Jannach's recommender reproducibility paper were unreadable for the same reason; their claims are excluded.
- The original Krichene and Rendle paper was not opened; its claim is cited through a later abstract.
- No field study was found that quantifies how often input-drift alerts predict performance loss in production.
- No independent evidence was found for TabPFN-4 or TabPFN-3.5 performance.
- No head-to-head was confirmed for global LightGBM with rich covariates versus 2026 forecasting foundation models.
- No official source states plainly when a feature store is unnecessary; that rule is inference.
- No first-party ML-specific guide to shadow or canary release with delayed labels was opened.
- W&B deduplication and registry alias details were not on the page opened.
- No universal threshold for drift scores, canary length or retraining frequency was found, so none is given.

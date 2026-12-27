# Current facts

These age quickly. Open the source and confirm before a decision depends on a row. If you cannot reach it, mark the decision provisional.

| Fact | Value | Source | Checked | Recheck by |
|---|---|---|---|---|
| TabPFN weight licences | 2.5 to 3.5 are non-commercial; production, client work and business decisions need a commercial licence or API agreement. Version 2 is Apache 2.0 plus attribution. The code's licence does not cover the weights | https://docs.priorlabs.ai/models | 2026-12-26 | 2027-03-26 |
| TabPFN size limits (rows x features) | v2 10K x 500; 2.5 and 2.6 100K x 2,000; 3 1M x 2,000; 3.5 1M x 20,000 (up to 6,000 recommended). Row and column maximums may not combine. Vendor limits, not evidence of accuracy | https://docs.priorlabs.ai/models | 2026-12-26 | 2027-03-26 |
| TabPFN-4 | Hosted, so data leaves your network; 10M x 23,000 with a 20.48B-cell cap. No independent evidence found | https://docs.priorlabs.ai/models | 2026-12-26 | 2027-03-26 |
| Tabular ranking snapshot | TabArena v0.1.4, 51 datasets: TabPFN-3 on defaults 1673 Elo, best boosted trees 1433, AutoGluon 4h ensemble 1695 (overlaps TabPFN-3). Third-party page dated June 2026 | https://www.codesota.com/tasks/tabular-ml | 2026-12-26 | 2027-03-26 |
| scikit-learn calibration advice | Isotonic is as good or better above about 1,000 calibration samples and overfits small sets (docs for 1.10.0) | https://scikit-learn.org/stable/modules/calibration.html | 2026-12-26 | 2027-06-26 |
| PyTorch scaling path | DDP, then FSDP2, then tensor or pipeline parallel. The deprecation status of the first FSDP API was not confirmed | https://docs.pytorch.org/tutorials/beginner/dist_overview.html | 2026-12-26 | 2027-06-26 |
| Transformers accumulation loss | Fix announced October 2024. Run the parity check on other trainers and custom losses | https://www.huggingface.co/blog/gradient_accumulation | 2026-12-26 | 2027-06-26 |

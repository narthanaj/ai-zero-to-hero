# syllabi-ml-core

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

I read current (2026 or Spring 2027) pages for every requested course except CS229, whose current syllabus is login-gated; I used its Autumn 2018 schedule. Most courses share one spine: framing and simple supervised models, then generalization/regularization, optimization, backprop, CNNs, sequence models, transformers, and finally LLM/RL/generative topics. Math and Python are prerequisites, not lecture content. Recent versions put LLM post-training, agents, and evaluation inside the core course.

Assignments commonly go from building components by hand to using frameworks. Project courses gate work in stages: a proposal with a named dataset and metric, then a midpoint with data, baseline, metric and first results, then a report. Where weights are published, evidence outweighs novelty: CS231n gives experiments 30%, equal to methods.

AI policies diverge sharply. The most reusable pattern is CMU 10-601's unaided attempt first, AI-assisted correction second.

Limits: syllabi show expert consensus on teaching, not proof that an ordering works better. Numeric debugging thresholds come from CS231n notes and Karpathy's 2019 post; they are heuristics, mostly from the pre-LLM era. Most web pages were read through an extraction model, so check exact wording before quoting.

## Findings

### 1. [strong] [CONFIRMED]

The introductory courses converge on a dependency order. MIT 6.390 (Fall 2026): regression and regularization, gradient descent, linear classification, features and neural nets, CNNs, representation learning, transformers, MDPs, RL, non-parametric models.

- Rule: Teach or diagnose in this order: linear model with regularization, gradient descent, classification, neural nets, CNNs, transformers, RL. If a learner is stuck, step back one stage instead of explaining the current one again.
- Source: https://introml.mit.edu/fall26/calendar (Fall 2026)

### 2. [strong] [CONFIRMED]

Berkeley CS189 (Fall 2026) opens with framing ML problems, reaches transformers in week 10, then covers pre-/post-training, REINFORCE through GRPO, test-time compute and agents, and diffusion.

- Rule: Begin a build with problem framing. Treat post-training, inference-time compute and agents as core material that follows transformers, not as an optional appendix.
- Source: https://eecs189.org/fa26/ (Fall 2026)

### 3. [strong] [not checked]

CMU 10-601 (Fall 2026) places overfitting and kNN in lecture 4 and model selection and experimental design in lecture 5, before perceptron, linear regression and neural networks.

- Rule: Fix the split, metric and model-selection procedure before choosing a model family.
- Source: https://www.mlcourse.org/10601/schedule (Fall 2026)

### 4. [strong] [CONFIRMED]

CS224n (Winter 2026) covers transformers by lecture 5, then pretraining, post-training, prompting/PEFT, agents/tools/RAG, benchmarking and evaluation, and reasoning. Assignment 4 is wholly about LLM benchmarking and evaluation.

- Rule: In an LLM track, make evaluation a separate built deliverable, not a closing paragraph on another task.
- Source: https://web.stanford.edu/class/cs224n/ (Winter 2026)

### 5. [strong] [not checked]

MIT 6.390 staff say they use Python and matrix/gradient prerequisites constantly but do not teach them explicitly. Berkeley, CMU and Stanford pages list similar programming, linear algebra, calculus or probability requirements, with some variation.

- Rule: Gate deep-learning work on a short check: matrix shapes, chain rule, conditional probability/Bayes, and debugging a non-trivial Python program. Remediate only the failed item.
- Source: https://introml.mit.edu/fall26/info (Fall 2026)

### 6. [strong] [not checked]

CMU 11-785 separates homework into P1, implementing low-level operations scored on correctness, and P2, an open-ended Kaggle competition with score cutoffs and up to 10 submissions a day.

- Rule: Pair every core concept with two tasks: a tested from-scratch component, then a framework-based task scored on held-out data. Cap scored submissions to limit leaderboard overfitting; that rationale is my inference, not the course's stated reason.
- Source: https://deeplearning.cs.cmu.edu/S27/index.html (Spring 2027 page)

### 7. [strong] [not checked]

CS231n's 2026 assignments progress from kNN, softmax and fully connected nets, to batch norm, dropout, CNNs and RNN captioning, to transformer captioning, self-supervised learning, diffusion and CLIP/DINO.

- Rule: Use a three-rung practice ladder: classifier basics, trainable deep nets, then modern generative and self-supervised models.
- Source: https://cs231n.stanford.edu/assignments.html (Spring 2026)

### 8. [strong] [CONFIRMED]

CS231n's published report rubric is introduction 10%, related work 10%, data 10%, methods 30%, experiments 30%, conclusion 5%, writing 5%.

- Rule: Budget as much effort for experiments as for methods. Include baseline comparisons plus relevant ablations, hyperparameter studies or failure analysis.
- Source: https://cs231n.stanford.edu/project.html (Spring 2026)

### 9. [strong] [not checked]

CS224n defines the milestone as approximately half the project. Typical custom model-building projects must have data, baseline model and evaluation metric set up, and experiments run to obtain preliminary results.

- Rule: At the halfway point, require all four. If any is missing, cut scope before adding model complexity; the scope-cut response is my inference.
- Source: https://web.stanford.edu/class/cs224n/project/Project_Milestone_Instructions.pdf (2026-02-17)

### 10. [strong] [not checked]

CS224n asks teams to say whether results were better or worse than expected, why, and what to do next. The final report should add qualitative evaluation such as error analysis, subset metrics or ablations.

- Rule: Record an expected result before each run. Afterwards log expected versus actual, a likely cause and the next experiment. Never finish with only a topline metric.
- Source: https://web.stanford.edu/class/cs224n/project/Project_Report_Instructions.pdf (2026-02-25)

### 11. [strong] [not checked]

CS230 milestones are assessed on following instructions and showing that risky assumptions were tested. Milestone metrics should come from held-out data, and prompting an LLM alone does not qualify as a project.

- Rule: List the assumptions that could kill the project and test the riskiest first. The training requirement is a course rule; do not turn it into advice against prompting in products.
- Source: https://cs230.stanford.edu/project/ (Fall 2026)

### 12. [strong] [not checked]

CS231n proposals must state the problem, background reading, data, method including existing implementations, and qualitative and quantitative evaluation, in 200-400 words.

- Rule: Do not start training until a one-paragraph brief answers all five. An unnamed dataset or metric blocks the start.
- Source: https://cs231n.stanford.edu/project.html (Spring 2026)

### 13. [moderate] [not checked]

CS231n notes recommend checking initial loss against its analytic value (2.302 for 10-class softmax), then overfitting about 20 examples to zero cost with regularization off. Passing the overfit test does not prove correctness.

- Rule: Before a full run, check loss is about ln(number of classes) for a balanced softmax with diffuse initial outputs, then overfit a tiny subset. Also inspect decoded inputs, because corrupted features can still be memorized.
- Source: https://cs231n.github.io/neural-networks-3/ (undated living notes)

### 14. [moderate] [CONFIRMED]

The same notes give gradient-check guides: relative error above 1e-2 is probably wrong, 1e-7 or less is good, and error grows with depth. They suggest an update-to-weight ratio near 1e-3.

- Rule: Gradient-check only custom backward code, in double precision with centered differences and dropout disabled. Use the 1e-3 ratio as a diagnostic, not a pass/fail gate, especially for modern optimizers or fine-tuning.
- Source: https://cs231n.github.io/neural-networks-3/ (undated living notes)

### 15. [moderate] [not checked]

Karpathy's recipe orders work as: inspect data, build an end-to-end skeleton with dumb baselines, overfit, regularize, tune, then squeeze. Checks include an input-independent baseline and changing one thing at a time.

- Rule: Do not tune before the skeleton checks pass. If real inputs do not beat zeroed inputs, debug the data path rather than the architecture.
- Source: https://karpathy.github.io/2019/04/25/recipe/ (2019-04-25)

### 16. [strong] [CORRECTED]

CMU 10-601 (Spring 2026) bans AI in Slot A, then allows AI and full collaboration in Slot B on missed questions. Each question takes the better score scaled to 95%, and the other 5% requires more than 50% in Slot A.

**Corrected by fact-check, use this instead:** The scoring is right. The ban is slightly overstated: Slot A must be human work, with no directly asking AI to answer a problem, no code agents and no AI IDEs, but conceptual questions to AI are tolerated though discouraged. Slot B opens after Slot A feedback and is due three days later. AI is never allowed in coding labs.

- Rule: In learning mode, get an unaided attempt first, give feedback, then allow AI-assisted correction on missed items. Do not impose this in delivery mode unless the user wants to learn.
- Source: https://www.cs.cmu.edu/~mgormley/courses/10601/ (Spring 2026)

### 17. [contested] [CONFIRMED]

AI rules conflict across courses. CS230 permits Claude Code and Codex for project coding with disclosure, but core analysis must be the student's own. CS189 bars vibe coding and reliance on agents and may require students to explain their work.

- Rule: Ask for the specific course policy before helping with graded work. For general learning, use the shared test: the person can explain the code and owns the analysis.
- Source: https://eecs189.org/fa26/syllabus/ (Fall 2026)

### 18. [strong] [not checked]

CS230 pairs a flipped classroom with Full Cycle of a DL Project in week 3 and DL Strategy in week 5. The project is 45% of the grade; assignments and quizzes, graded on completion, total 20%.

- Rule: Introduce project-cycle decisions early and alongside fundamentals. Judge capability mainly by a finished project plus an independent check of understanding.
- Source: https://cs230.stanford.edu/ (Fall 2026)

## Failure modes

- Starting to train before the dataset, metric and baseline exist.
- Underestimating data collection and infrastructure work, which the CS229 project FAQ flags as hardest on small teams.
- Reporting only a topline number, with no baseline comparison, error analysis or limitations.
- Treating a successful tiny-subset overfit as proof of correctness; a model can memorize buggy features.
- Leaving dropout or augmentation on during gradient checks, or using single precision.
- Accepting a best hyperparameter at the edge of its search range instead of extending the range.
- Adding several model changes at once, so gains cannot be attributed.
- Letting AI produce the first attempt when the goal is learning, leaving code the learner cannot explain.
- Putting key evidence in an appendix that reviewers may not read.
- Applying pre-LLM training heuristics as hard thresholds to modern fine-tuning.

## Skill ideas

### ml-project-gates (practitioner)

Fixes: Projects reach late stages without a baseline, a trustworthy metric or evidence for their claims.

- Write a 200-400 word brief: problem, prior work, data, method and existing implementations, evaluation.
- List project-killing assumptions and test the riskiest first.
- Fix the splits and metric before choosing a model.
- Build the simplest credible baseline end to end.
- Midpoint gate: data, baseline, metric and preliminary results all exist; otherwise cut scope.
- Before each experiment, write the expected result; afterwards record actual, likely cause and next step.
- Finish with a baseline table, at least one ablation or subset analysis, inspected failures and limitations.

Done when: The brief names a dataset and metric; the results table compares the final system with a baseline on held-out data; failures and limitations are documented; every experiment has an expected-versus-actual entry.

### training-sanity-ladder (practitioner)

Fixes: Silent data or training bugs are mistaken for architecture or tuning problems.

- Inspect raw examples for duplicates, corruption, label errors and imbalance.
- Fix the seed and disable augmentation and other extras.
- Decode and view the exact tensors entering the model.
- Compare initial loss with its analytic expectation.
- Overfit one tiny batch or about 20 examples with regularization off.
- Confirm real inputs beat zeroed inputs.
- Gradient-check custom backward code only.
- Only then scale up, regularize, and tune with log-scale random search from coarse to fine; extend a range if the best value is at its edge.
- Change one thing at a time.

Done when: Each applicable check has a recorded observed value and pass/fail result before the first full training run, with justified exemptions noted.

### ml-learning-path (foundation)

Fixes: Learners jump to agents or fine-tuning with unknown gaps, or are sent through a whole curriculum they do not need.

- Check shapes, chain rule, Bayes and Python debugging; remediate only failures.
- Follow the spine: framing, evaluation and generalization, linear models, optimization, backprop, CNNs/sequences, transformers, pre-/post-training, then RAG/agents, RL or generative models as the goal requires.
- For each stage, pair a small from-scratch component with a framework task on held-out data.
- Require an unaided first attempt, then feedback, then AI-assisted correction.
- Have the learner explain the result and redo a missed exercise later from scratch.

Done when: For each stage attempted, the from-scratch component passes tests, the applied task beats a stated baseline, and the learner explains one failure without assistance.

## Best sources

- [CS224N Project Milestone Instructions](https://web.stanford.edu/class/cs224n/project/Project_Milestone_Instructions.pdf): Read in full; gives the clearest midpoint criterion.
- [CS224N Project Report Instructions](https://web.stanford.edu/class/cs224n/project/Project_Report_Instructions.pdf): Read in full; specifies baselines, qualitative analysis and holistic grading criteria.
- [CS231n Course Project](https://cs231n.stanford.edu/project.html): Publishes section weights, proposal questions and staged milestones.
- [CS231n Neural Networks Part 3](https://cs231n.github.io/neural-networks-3/): Concrete training diagnostics with numeric guides.
- [A Recipe for Training Neural Networks](https://karpathy.github.io/2019/04/25/recipe/): Ordered practitioner process; dated 2019 and experience-based.
- [CMU 10-301/10-601 syllabus](https://www.cs.cmu.edu/~mgormley/courses/10601/): Detailed two-slot policy separating unaided and AI-assisted work.
- [Berkeley CS189/289A Fall 2026](https://eecs189.org/fa26/): Current broad ML sequence extending through GRPO, agents and diffusion.
- [CMU 11-785 Spring 2027](https://deeplearning.cs.cmu.edu/S27/index.html): From-scratch plus Kaggle homework model, lecture order and project weights.
- [MIT 6.390 Fall 2026 calendar](https://introml.mit.edu/fall26/calendar): Compact, current introductory topic order.
- [CMU 10-701 Fall 2026](https://10-701.github.io/): PhD-level comparison: similar spine with more theory, no project listed and strict AI limits.
- [CS229 Autumn 2018 syllabus](https://cs229.stanford.edu/syllabus-autumn2018.html): Accessible classical-ML sequence and project timeline, but eight years old.
- [MIT 6.S191](https://introtodeeplearning.com/): 2027 bootcamp sequence and labs: music generation, facial detection, LLM fine-tuning.

## Not found or not confirmed

- Current CS229 syllabus, grading and project rules: the Summer 2026 documents require Stanford login. The 40% project weight comes from an undated FAQ.
- CS224n 2026 lecture 6 practical tips: the slide PDF was downloaded but not read, because text extraction was blocked by the shell allowlist; no findings rely on it.
- The CS224n 2026 proposal instructions PDF was not located.
- Titles of MIT 6.390 homework and labs, and Berkeley CS189 homework topics, were not on the pages opened.
- The 11-785 page is internally inconsistent about whether HW4 is split into P1 and P2, and dated project milestones were not available.
- No explicit AI policy found on the 11-785 S27 page or the MIT 6.390 collaboration page.
- No controlled evidence was found, or specifically searched for, that this topic order or the two-slot AI policy improves learning outcomes.

# practitioner-roadmaps

Collected 2026-12-26. Status shows the fact-check result; "not checked" means the claim was not in the checked sample.

The practitioner paths agree on several things. Ship something small early, then go down into internals. Build evaluation before optimising. Start with simple prompting and retrieval, and leave fine-tuning until it is justified. Reading traces by hand is the central skill. They disagree on direction: fast.ai is top-down, while Karpathy builds up from micrograd. No source compares the two orders experimentally, so choose by goal. Few courses publish hard capability gates, so the checkpoints in my skill candidates are syntheses.

Evidence on learning with AI is mixed. Short trials found lower comprehension after unstructured AI help (Shen and Tamkin, n=52; Martin-Lopez, n=69). A 7,200-student trial of instructor-designed tools found better proctored-exam learning. The design of the help seems to matter, but long-term deskilling is not established. In one trial, learners' self-reports did not track their results, so test them unaided.

Caveat: pages were read through a summarising fetch tool, so recheck quotes against the originals before publishing them. The PNAS paper was blocked; its figures come from a secondary article.

## Findings

### 1. [moderate] [CONFIRMED]

In a randomised trial of 52 mostly junior engineers learning the Trio library, the AI group averaged 50% on a quiz versus 67% without AI (p=0.01, d=0.738). The roughly 2-minute time saving was not significant (p=0.391). The largest gap was on debugging questions.

- Rule: When the goal is learning an unfamiliar library, do not let the agent produce the solution unexplained. Finish with an unaided debugging and code-reading check. Limits: small sample, immediate quiz, chat sidebar rather than an agent, and the study is by Anthropic.
- Source: https://www.anthropic.com/research/AI-assistance-coding-skills (2026-01-29)

### 2. [weak] [CONFIRMED]

In the same trial, interaction style tracked quiz scores: generate-then-comprehend 86% (n=2), hybrid code plus explanation 68% (n=3), conceptual questions only 65% (n=7), delegation 39% (n=4), progressive reliance 35% (n=4), iterative AI debugging 24% (n=4). The authors say this is not causal.

- Rule: In learning mode, prefer conceptual questions, or generation followed by the learner explaining the code. Treat repeatedly pasting errors back to the AI as the signal to stop and have the learner form a hypothesis. Do not quote the percentages as reliable effects, because the cells hold 2 to 7 people.
- Source: https://www.anthropic.com/research/AI-assistance-coding-skills (2026-01-29)

### 3. [moderate] [CONFIRMED]

A pre-registered randomised trial with 7,200 students at 19 universities over three semesters found that instructor-designed AI tools improved learning on proctored in-person exams, with no change in engagement or satisfaction. The abstract gives no effect size.

- Rule: Do not tell learners that AI always harms learning. Design the help around the course goal and measure it with unaided assessment.
- Source: https://arxiv.org/abs/2611.19099 (2026-11)

### 4. [moderate] [CONFIRMED]

In a Turkish high school maths trial (PNAS 2025, read through a secondary article), plain chat raised practice scores 48% but lowered the later unassisted exam 17%. A hint-giving tutor raised practice 127% with about zero exam effect. Neither group's self-report tracked its results.

- Rule: Never use assisted output or learner confidence as evidence of skill. Withholding answers prevented harm here but produced no gain, so the tutor should also initiate retrieval questions. That last step is an inference, not a tested result.
- Source: https://betterbydsgn.substack.com/p/the-guardrails-worked-the-students (Study published 2025-06; article undated in my reading)

### 5. [contested] [not checked]

A selective, non-peer-reviewed, AI-led evidence review reports a 69-person crossover study in which AI raised task completion while median correct answers about one's own code fell from 100% to 87.5%. It also lists studies with no comprehension drop, and says long-term deskilling in software is not established.

- Rule: State the risk as reduced immediate comprehension, not proven permanent skill loss. After AI-assisted work, ask the author to explain the code before moving on.
- Source: https://does-ai-help.github.io/ (2026)

### 6. [moderate] [not checked]

In a four-arm trial (N=431) in an introductory programming course, brief instruction improved learning-oriented prompting by 8 to 51 percentage points and the gains lasted six weeks. Final exam performance did not differ between arms.

- Rule: Do not treat better prompting as proof of better programming. Assess the two separately.
- Source: https://arxiv.org/abs/2602.16033 (2026-02)

### 7. [moderate] [not checked]

fast.ai teaches top-down: learners deploy their own model by the end of lesson 2 and theory follows. It asks for about a year of coding and high school maths, and says special hardware, large data and university maths are not needed. Part 1 is the 2022 edition.

- Rule: For application-focused learners, make a deployed artefact on their own data the first checkpoint and defer maths until something needs it. Check library versions, since the material is from 2022.
- Source: https://course.fast.ai/ (2022 edition)

### 8. [moderate] [not checked]

Karpathy's Zero to Hero runs bottom-up: micrograd, makemore (bigram, MLP, activations and BatchNorm, manual backprop, WaveNet), GPT, then the tokenizer. It assumes solid Python and introductory maths, and the earlier videos are recommended before the GPT one.

- Rule: Use this order for learners who need model internals. Do not start at the GPT lecture unless they already know autoregressive modelling, tensors and PyTorch nn.
- Source: https://karpathy.ai/zero-to-hero.html (Undated, marked ongoing)

### 9. [strong] [CONFIRMED]

nanochat covers tokenisation, pretraining, fine-tuning, evaluation, inference and RL. Its README quotes about $48 and 2 hours on an 8xH100 node for GPT-2 capability, or about $15 on spot. A 12-layer model pretrains in about 5 minutes for quick tests, and the CPU path is said not to give strong results.

- Rule: Use it as the full-stack capstone. Iterate at depth 12, and pay for a full run only after a change helps at small scale. Changes should hold across depth settings. Recheck prices before spending.
- Source: https://github.com/karpathy/nanochat (README, entries to 2026-03)

### 10. [weak] [not checked]

In an interview, Karpathy said that if he cannot build something he does not understand it, and advised studying nanochat by building it without copy-paste. He found agents not net useful on that novel codebase but good for boilerplate, and preferred autocomplete. This is a dated expert opinion, and secondary reports say his view of agents later shifted.

- Rule: For a learning rebuild, allow the reference to be read but not pasted. Delegate boilerplate, and keep the concept being learned hand-written. Do not cite this as evidence about current agents.
- Source: https://www.dwarkesh.com/p/andrej-karpathy (2025-10)

### 11. [strong] [not checked]

Karpathy's training recipe is ordered: inspect the data, build a skeleton with dumb baselines, overfit, regularise, tune, then squeeze. Its checks include loss at init equal to -log(1/n_classes), an input-independent baseline, overfitting a batch of as few as two examples, and viewing decoded inputs immediately before the model call.

- Rule: Do not tune hyperparameters until these checks pass. Add complexity one signal at a time, with an expected gain stated in advance.
- Source: https://karpathy.github.io/2019/04/25/recipe/ (2019-04-25)

### 12. [strong] [not checked]

Chip Huyen's AI Engineering puts two evaluation chapters before prompting, then RAG and agents, fine-tuning, dataset engineering, inference optimisation, and architecture with user feedback. It calls a solid evaluation pipeline the first step, and says term-based retrieval can be a strong baseline.

- Rule: Teach and build in this order: evaluation, prompt, simple retrieval. After that, choose between complex retrieval and fine-tuning from observed failure modes, not by a fixed ladder.
- Source: https://raw.githubusercontent.com/chiphuyen/aie-book/main/chapter-summaries.md (Book, 2025)

### 13. [moderate] [CONFIRMED]

Husain and Shankar advise starting with 100 diverse traces, annotating at least the first 30 yourself, and continuing past 100 while still learning. After significant changes, spend 30 minutes on 20 to 50 outputs. They report spending 60 to 80% of development time on error analysis and evaluation.

- Rule: Gate evaluator building on completed manual error analysis. Do not outsource that analysis or let an LLM propose groupings before 30 to 50 traces are hand-coded. These are practitioner heuristics from authors who sell a course.
- Source: https://hamel.dev/blog/posts/evals-faq/ (2026-09-18, modified 2026-11-28)

### 14. [moderate] [CONFIRMED]

For LLM judges, the same FAQ advises 100 to 200 labelled examples per failure mode, split 10-20% train, 40-45% dev and 40-45% final test, with 30 to 50 passes and 30 to 50 fails in both dev and test. It uses TPR and TNR, defaults to pass/fail over 1-5 scales, and gives no universal cutoff.

- Rule: Do not trust a judge without held-out TPR and TNR. Use code assertions first, and build a judge only for failures a prompt fix does not solve.
- Source: https://hamel.dev/blog/posts/evals-faq/ (2026-11-28)

### 15. [moderate] [not checked]

Andrew Ng's Agentic AI course introduces evals in module 1, then covers reflection, tool use, practical tips (evals, error analysis, component-level evals) and highly autonomous agents last. It assumes intermediate Python and basic LLM and API knowledge.

- Rule: Introduce a small eval with the first workflow, and leave multi-agent or highly autonomous designs until error analysis is routine.
- Source: https://www.deeplearning.ai/courses/agentic-ai (Launched 2025-10)

### 16. [weak] [not checked]

In a DeepLearning.AI conversation, Ng says many teams delay evals too long, that casual evals suit only the early stages, and that using agents to diagnose failures gave unreliable results needing much human steering. Speaker labels were inferred from context.

- Rule: Start with casual checks on day one and add rigour as the project matures. Keep a human reading traces when an agent proposes failure causes.
- Source: https://www.deeplearning.ai/courses/evaluating-and-improving-agentic-applications/lesson/53tpudpi/a-conversation-between-laurie-voss-and-andrew-ng (Not shown)

### 17. [moderate] [not checked]

Hugging Face's agents course asks learners to aim for 30% on 20 GAIA validation questions, scored by exact match. This is one of the few numeric capability targets found in these paths.

- Rule: Use an external benchmark score as a level gate, but check output formatting first, because exact match can fail a correct answer. Clearing 30% does not show production readiness.
- Source: https://huggingface.co/learn/agents-course/unit4/hands-on (Undated)

### 18. [moderate] [not checked]

roadmap.sh describes an AI engineer as someone applying existing tools and pre-trained models to products without building models from scratch, while ML engineers and researchers focus more on creating models or theory.

- Rule: Ask for the target role before setting a path. For AI engineers, make training from scratch an optional depth track, not a prerequisite.
- Source: https://roadmap.sh/ai-engineer (Page tagline mentions 2026)

## Failure modes

- Judging skill by assisted output or confidence: in the maths trial, self-reports did not track unassisted results.
- Pasting errors back to the AI until it works: the lowest-scoring pattern in the Trio study (24%, n=4, not causal).
- Building LLM judges or adopting generic metrics before reading traces.
- Trusting an LLM judge with no held-out TPR and TNR.
- Treating a 100% eval pass rate as success when the evals may be too easy.
- Fine-tuning or adding complex retrieval before an eval pipeline and a simple baseline exist.
- Tuning a training run before the init-loss, input-independent baseline and overfit-one-batch checks pass.
- Starting at the GPT-from-scratch lecture without the earlier autoregressive and PyTorch groundwork.
- Watching course videos without running and altering the notebooks, which fast.ai says loses much of the value.
- Assuming better prompting means better programming: exam results did not differ in the N=431 trial.

## Skill ideas

### learning-path-router (foundation)

Fixes: Learners follow a generic roadmap that ignores their target role and current ability, or stall on theory they do not need.

- Ask for the target: application engineer, model or training engineer, or developer using AI tools.
- Place the learner by an unaided task, not by self-rating.
- Application path: deploy a small app, add evals, then prompting, simple retrieval, agents, and fine-tuning only when failures justify it.
- Model path: micrograd, makemore, GPT, tokenizer, then nanochat.
- Name what is deferred and what would trigger returning to it.
- Give each stage one artefact and one unaided check. These gates are my synthesis, not a published standard.

Done when: The learner has a written path with a target role, a placement result, one artefact and one unaided check per stage, and an explicit deferred list.

### learn-without-outsourcing (foundation)

Fixes: The agent finishes the task but the learner cannot explain, debug or extend the result.

- Ask whether the goal is delivery or learning, and apply these rules only to learning.
- Have the learner attempt or predict before showing code.
- Hand over boilerplate, but leave the target concept for the learner to write.
- Answer conceptual questions fully, and follow any generated code with a learner explanation.
- After two pasted errors in a row, ask for a hypothesis before helping. The number two is a design choice, not a research finding.
- End with an unaided check: explain a key section, fix a planted bug, and make a small change. Repeat it in a later session.

Done when: Without AI help, the learner has explained the code, fixed a planted bug and made one change, and the result is recorded.

### error-analysis-first (practitioner)

Fixes: Teams build dashboards and judges for failures they have never observed.

- Collect 100 diverse traces, using synthetic inputs if there is no traffic.
- Have a domain-aware human annotate at least the first 30, noting the earliest upstream error.
- Group failures only after 30 to 50 are hand-coded, then count them.
- Fix obvious prompt or code faults before writing an evaluator.
- Use assertions where possible, and binary judges for the rest.
- For each judge, label 100 to 200 examples, split them train, dev and test, and report held-out TPR and TNR.
- Put regressions in CI, and review fresh traces every 2 to 4 weeks.

Done when: A counted failure list exists from at least 100 traces, each automated evaluator maps to an observed failure, and every judge has held-out TPR and TNR recorded.

### training-run-preflight (advanced)

Fixes: Compute is spent tuning a model whose data or training loop is silently broken.

- Inspect the data by hand for duplicates, corruption, imbalance and bias.
- Fix the random seed and turn off augmentation.
- Check that the initial loss matches theory, for example -log(1/n_classes).
- Beat an input-independent baseline.
- Overfit one tiny batch to near the minimum loss.
- View decoded inputs immediately before the model call.
- Start from a proven simple architecture, and add one change at a time with a predicted gain.
- Test at small scale before paying for a full run.

Done when: Each check has a logged result, and the small-scale run shows the predicted gain before the full run starts.

## Best sources

- [LLM Evals FAQ (Husain and Shankar)](https://hamel.dev/blog/posts/evals-faq/): The most concrete set of numeric evaluation heuristics found, updated November 2026. The authors sell an evals course.
- [How AI assistance impacts coding skills (Anthropic)](https://www.anthropic.com/research/AI-assistance-coding-skills): Randomised evidence on learning a library with AI, with its limits stated.
- [Instructor-designed AI trial across 19 universities](https://arxiv.org/abs/2611.19099): A large pre-registered counterweight to claims that AI always harms learning.
- [A Recipe for Training Neural Networks](https://karpathy.github.io/2019/04/25/recipe/): An ordered list of checkable training steps.
- [AI Engineering chapter summaries (Chip Huyen)](https://raw.githubusercontent.com/chiphuyen/aie-book/main/chapter-summaries.md): Shows an evaluation-first sequence for application work.
- [nanochat](https://github.com/karpathy/nanochat): A full-stack LLM capstone with stated cost and time figures.
- [Practical Deep Learning for Coders](https://course.fast.ai/): The clearest top-down path, with an explicit list of what is not needed.

## Not found or not confirmed

- Any controlled comparison of top-down and bottom-up orders for learning AI development.
- A replication of the Trio study, or a trial of agentic coding tools with a long-term skill measure. One search only, so this is not proof that none exists.
- The PNAS paper itself (HTTP 403). Its figures come from a Substack article, which also mentions a correction; a search summary says that correction covers only an author affiliation.
- The effect size in the 19-university trial: the PDF was unreadable through the fetch tool and the abstract gives none.
- The Martin-Lopez paper in full: its figures come from secondary summaries.
- The current roadmap.sh node order: the live page exposed only text, and I did not open the PDF version.
- An explicit skip list from roadmap.sh, Made With ML or the Hugging Face LLM course in the pages I read.
- The current status of Karpathy's LLM101n course.
- Chip Huyen's detailed criteria for choosing RAG or fine-tuning, which the public chapter summary does not include.

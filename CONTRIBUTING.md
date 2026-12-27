# Contributing

Thanks for helping. The most useful contribution is a real case where a skill gave bad advice or did not start when it should have.

## Where to start

| You have | Do this |
|---|---|
| A skill that went wrong | Open a [skill problem](https://github.com/narthanaj/ai-zero-to-hero-skills/issues/new?template=skill-problem.yml) |
| A typo, broken link or outdated fact | Open a pull request |
| A new or changed rule | Open a pull request with its source |
| A new skill, or a large change | Open an [idea](https://github.com/narthanaj/ai-zero-to-hero-skills/issues/new?template=idea.yml) first, so you don't write something that won't be merged |
| A security problem | Follow [SECURITY.md](SECURITY.md) |

## Set up

You need Git, Python 3 and Claude Code. Fork and clone the repository, then:

```sh
scripts/link    # use your working copy in Claude Code
scripts/lint    # check every skill
```

If you installed the pack as a plugin, uninstall that first, or every skill appears twice.

## What gets merged

[AGENTS.md](AGENTS.md) is the full writing standard. The points that matter most:

- **Every rule that Claude would not already follow needs a source** you opened yourself. If it's your own judgement, say so in the text.
- **Short beats complete.** Keep `SKILL.md` to about 6 KB and move detail into `references/`.
- **Each topic has one home.** Link to the skill that owns it.
- **Write it in your own words.** Copy nothing from other packs or articles.

You may use AI to help. Read the result and check its sources before you open the pull request, because you are the one vouching for it.

## Tests

The `lint` check and the installer tests run on every pull request. They cost nothing. If you change `installer/`, run `node --test` first (Node.js 22 or later).

If you change a skill's description or behaviour, please also run the affected cases. They use your own Claude account and cost money, so set a limit:

```sh
claude plugin eval . --tag build-evals --no-publish --max-cost-usd 10
```

If you can't run them, say so in the pull request. Cases are generated: edit the tables in `scripts/make-evals.py`, run it, and commit both. Record scores in `evals/RESULTS.md`, including the bad ones.

By contributing, you agree that your work is released under the [MIT licence](LICENSE).

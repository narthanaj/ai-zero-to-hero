# Security policy

## Report a problem privately

Use GitHub's [private report form](https://github.com/narthanaj/ai-zero-to-hero-skills/security/advisories/new). Please do not open a public issue or pull request for it.

Include the skill or script, how to reproduce the problem, and what could go wrong.

This project has one maintainer, so replies are best effort. You will be credited in the fix unless you ask not to be.

## What counts

Skills are instructions that an AI agent follows on your machine, so harmful text matters as much as harmful code:

- Advice in a skill that would expose data or credentials, weaken a security control, or cause damage that cannot be undone.
- Text that could make an agent act against its user.
- A flaw in `scripts/` or the GitHub workflow.

Advice that is wrong but not dangerous is a normal [issue](https://github.com/narthanaj/ai-zero-to-hero-skills/issues/new/choose). Problems in Claude Code itself go to Anthropic.

## Supported versions

Only the latest release gets fixes.

## Before you install

Read any skill before you use it, including these. This pack has no hooks, no MCP servers and no code that runs by itself. The scripts run only when you start them.

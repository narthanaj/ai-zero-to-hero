// Reads the machine: which AI tools are installed, and whether a person can answer questions.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AGENTS } from './agents.mjs';

export function createContext({ home = os.homedir(), cwd = process.cwd(), env = process.env, platform = process.platform } = {}) {
  return { home, cwd: path.resolve(cwd), env, platform, configHome: env.XDG_CONFIG_HOME?.trim() || path.join(home, '.config') };
}

export function detectAgents(ctx) {
  return AGENTS.filter((agent) =>
    agent.signs.some((sign) => {
      const place = typeof sign === 'function' ? sign(ctx) : path.join(ctx.home, sign);
      return Boolean(place) && fs.existsSync(place);
    }),
  );
}

const AI_TOOL_VARIABLES = ['CLAUDECODE', 'CURSOR_AGENT', 'CODEX_SANDBOX', 'GEMINI_CLI', 'OPENCODE', 'AI_AGENT'];

/** False in CI, in a pipe, or when an AI tool runs the command: nobody is there to answer. */
export function canAsk(ctx, stdin = process.stdin, stdout = process.stdout) {
  const automated = (ctx.env.CI && ctx.env.CI !== 'false') || AI_TOOL_VARIABLES.some((name) => ctx.env[name]);
  return Boolean(stdin.isTTY && stdout.isTTY && !automated);
}

/** True if the Claude Code plugin of this pack is also installed, which would show every skill twice. */
export function hasClaudePlugin(ctx) {
  const claude = ctx.env.CLAUDE_CONFIG_DIR?.trim() || path.join(ctx.home, '.claude');
  try {
    return fs.readFileSync(path.join(claude, 'plugins', 'installed_plugins.json'), 'utf8').includes('"ai-zero-to-hero@');
  } catch {
    return false;
  }
}

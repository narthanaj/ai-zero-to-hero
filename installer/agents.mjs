// Every AI tool the installer knows: where it reads skills, and how to tell it is installed.
// Folder and detection data adapted from https://github.com/vercel-labs/skills (MIT). See THIRD_PARTY.md.
import fs from 'node:fs';
import path from 'node:path';

export const SHARED = '.agents/skills';

const expandHome = (value, home) => (value === '~' || /^~[/\\]/.test(value) ? path.join(home, value.slice(1)) : value);
/** A tool's own home folder: its environment variable if set, otherwise a folder under the user's home. */
const toolHome = (name, fallback) => (ctx) => {
  const value = ctx.env[name]?.trim();
  return value ? path.resolve(ctx.cwd, expandHome(value, ctx.home)) : path.join(ctx.home, fallback);
};
const config = (dir) => (ctx) => path.join(ctx.configHome, dir);
const project = (dir) => (ctx) => path.join(ctx.cwd, dir);
const absolute = (dir) => () => dir;

const claudeHome = toolHome('CLAUDE_CONFIG_DIR', '.claude');
const hermesHome = (ctx) =>
  ctx.env.HERMES_HOME?.trim() || ctx.platform !== 'win32'
    ? toolHome('HERMES_HOME', '.hermes')(ctx)
    : path.join(ctx.env.LOCALAPPDATA?.trim() || path.join(ctx.home, 'AppData', 'Local'), 'hermes');
const reasonixHome = (ctx) =>
  ctx.env.REASONIX_HOME?.trim() || ctx.platform !== 'win32'
    ? toolHome('REASONIX_HOME', '.reasonix')(ctx)
    : path.join(ctx.env.APPDATA?.trim() || path.join(ctx.home, 'AppData', 'Roaming'), 'reasonix');
const openclawHome = (ctx) => {
  if (ctx.env.OPENCLAW_STATE_DIR?.trim()) return toolHome('OPENCLAW_STATE_DIR', '')(ctx);
  const home = toolHome('OPENCLAW_HOME', '')(ctx);
  const found = ['.openclaw', '.clawdbot', '.moltbot'].find((dir) => fs.existsSync(path.join(home, dir)));
  return path.join(home, found ?? '.openclaw');
};
const zedAppData = (ctx) => (ctx.env.APPDATA?.trim() ? path.join(ctx.env.APPDATA.trim(), 'Zed') : null);

function usesEve(ctx) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ctx.cwd, 'package.json'), 'utf8'));
    const uses = pkg.dependencies?.eve || pkg.devDependencies?.eve;
    return uses && fs.existsSync(path.join(ctx.cwd, 'agent')) ? path.join(ctx.cwd, 'agent') : null;
  } catch {
    return null;
  }
}

// [id, name, project folder, folder for all projects (null: project only), signs that it is installed]
// A plain string is relative to the project or to the user's home. A sign may be a function returning a path.
const TABLE = [
  ['claude-code', 'Claude Code', '.claude/skills', (ctx) => path.join(claudeHome(ctx), 'skills'), claudeHome],
  ['cursor', 'Cursor', SHARED, SHARED, '.cursor'],
  ['codex', 'Codex', SHARED, SHARED, toolHome('CODEX_HOME', '.codex'), absolute('/etc/codex')],
  ['github-copilot', 'GitHub Copilot', SHARED, SHARED, '.copilot'],
  ['gemini-cli', 'Gemini CLI', SHARED, SHARED, '.gemini'],
  ['windsurf', 'Windsurf', SHARED, SHARED, '.codeium/windsurf'],
  ['opencode', 'OpenCode', SHARED, SHARED, config('opencode')],
  ['cline', 'Cline', SHARED, SHARED, '.cline'],
  ['roo', 'Roo Code', SHARED, SHARED, '.roo'],
  ['zed', 'Zed', SHARED, SHARED, config('zed'), zedAppData],
  ['adal', 'AdaL', '.adal/skills', '.adal/skills', '.adal'],
  ['aider-desk', 'AiderDesk', '.aider-desk/skills', '.aider-desk/skills', '.aider-desk'],
  ['amp', 'Amp', SHARED, SHARED, config('amp')],
  ['antigravity', 'Antigravity', SHARED, '.gemini/config/skills', '.gemini/antigravity', '.gemini/antigravity-ide', '.gemini/config/config.json'],
  ['antigravity-cli', 'Antigravity CLI', SHARED, SHARED, '.gemini/antigravity-cli'],
  ['astrbot', 'AstrBot', 'data/skills', '.astrbot/data/skills', '.astrbot', project('astrbot'), project('data/plugins')],
  ['augment', 'Augment', SHARED, SHARED, '.augment'],
  ['autohand-code', 'Autohand Code CLI', SHARED, SHARED, toolHome('AUTOHAND_HOME', '.autohand')],
  ['bob', 'IBM Bob', '.bob/skills', '.bob/skills', '.bob'],
  ['codearts-agent', 'CodeArts Agent', '.codeartsdoer/skills', '.codeartsdoer/skills', '.codeartsdoer'],
  ['codebuddy', 'CodeBuddy', '.codebuddy/skills', '.codebuddy/skills', '.codebuddy', project('.codebuddy')],
  ['codemaker', 'Codemaker', '.codemaker/skills', '.codemaker/skills', '.codemaker'],
  ['codestudio', 'Code Studio', SHARED, SHARED, '.codestudio'],
  ['command-code', 'Command Code', SHARED, SHARED, '.commandcode'],
  ['continue', 'Continue', '.continue/skills', '.continue/skills', '.continue', project('.continue')],
  ['cortex', 'Cortex Code', SHARED, '.snowflake/cortex/skills', '.snowflake/cortex'],
  ['crush', 'Crush', SHARED, SHARED, '.config/crush'],
  ['deepagents', 'Deep Agents', SHARED, SHARED, '.deepagents'],
  ['devin', 'Devin for Terminal', SHARED, SHARED, config('devin')],
  ['dexto', 'Dexto', SHARED, SHARED, '.dexto'],
  ['droid', 'Droid', SHARED, SHARED, '.factory'],
  ['eve', 'Eve', 'agent/skills', null, usesEve],
  ['firebender', 'Firebender', SHARED, SHARED, '.firebender'],
  ['forgecode', 'ForgeCode', '.forge/skills', SHARED, '.forge'],
  ['fx', 'fx', SHARED, SHARED, '.fx'],
  ['goose', 'Goose', SHARED, SHARED, config('goose')],
  ['grok', 'Grok Build', SHARED, SHARED, toolHome('GROK_HOME', '.grok')],
  ['hermes-agent', 'Hermes Agent', SHARED, (ctx) => path.join(hermesHome(ctx), 'skills'), hermesHome],
  ['inference-sh', 'inference.sh', '.inferencesh/skills', '.inferencesh/skills', '.inferencesh'],
  ['jazz', 'Jazz', '.jazz/skills', SHARED, '.jazz', project('.jazz')],
  ['junie', 'Junie', SHARED, SHARED, '.junie'],
  ['kilo', 'Kilo Code', SHARED, SHARED, '.kilo', '.kilocode'],
  ['kimchi', 'Kimchi', SHARED, SHARED, '.config/kimchi'],
  ['kimi-code-cli', 'Kimi Code CLI', SHARED, SHARED, '.kimi-code', '.kimi'],
  ['kiro-cli', 'Kiro CLI', SHARED, SHARED, '.kiro'],
  ['kode', 'Kode', '.kode/skills', '.kode/skills', '.kode'],
  ['lingma', 'Lingma', '.lingma/skills', '.lingma/skills', '.lingma'],
  ['loaf', 'Loaf', SHARED, SHARED, '.loaf'],
  ['mcpjam', 'MCPJam', SHARED, SHARED, '.mcpjam'],
  ['minimax-code', 'MiniMax Code', SHARED, SHARED, '.minimax', absolute('/Applications/MiniMax Code.app')],
  ['mistral-vibe', 'Mistral Vibe', SHARED, SHARED, toolHome('VIBE_HOME', '.vibe')],
  ['moxby', 'Moxby', '.moxby/skills', '.moxby/skills', '.moxby'],
  ['mux', 'Mux', SHARED, SHARED, '.mux'],
  ['neovate', 'Neovate', '.neovate/skills', '.neovate/skills', '.neovate'],
  ['ona', 'Ona', SHARED, '.ona/skills', '.ona'],
  ['openclaw', 'OpenClaw', SHARED, (ctx) => path.join(openclawHome(ctx), 'skills'), openclawHome],
  ['openhands', 'OpenHands', SHARED, SHARED, '.openhands'],
  ['pi', 'Pi', SHARED, SHARED, '.pi/agent'],
  ['pochi', 'Pochi', SHARED, SHARED, '.pochi'],
  ['posit-assistant', 'Posit Assistant', SHARED, SHARED, '.posit/assistant', '.positai'],
  ['promptscript', 'PromptScript', SHARED, null, project('.promptscript'), project('promptscript.yaml')],
  ['qoder', 'Qoder', SHARED, SHARED, '.qoder'],
  ['qoder-cn', 'Qoder CN', SHARED, SHARED, '.qoder-cn'],
  ['qwen-code', 'Qwen Code', SHARED, SHARED, toolHome('QWEN_HOME', '.qwen')],
  ['reasonix', 'Reasonix', SHARED, SHARED, reasonixHome],
  ['replit', 'Replit', SHARED, null, project('.replit')],
  ['rovodev', 'Rovo Dev', SHARED, SHARED, '.rovo', '.rovodev'],
  ['sarvam-code', 'Sarvam Code', SHARED, SHARED, toolHome('SARVAM_HOME', '.sarvam')],
  ['tabnine-cli', 'Tabnine CLI', SHARED, SHARED, '.tabnine'],
  ['terramind', 'Terramind', '.terramind/skills', '.terramind/skills', '.terramind'],
  ['tinycloud', 'Tinycloud', '.tinycloud/skills', '.tinycloud/skills', '.tinycloud'],
  ['trae', 'Trae', '.trae/skills', '.trae/skills', '.trae'],
  ['trae-cn', 'Trae CN', '.trae/skills', '.trae-cn/skills', '.trae-cn'],
  ['warp', 'Warp', SHARED, SHARED, '.warp'],
  ['zcode', 'ZCode', SHARED, SHARED, '.zcode', absolute('/Applications/ZCode.app')],
  ['zencoder', 'Zencoder', SHARED, SHARED, '.zencoder'],
  ['zenflow', 'Zenflow', SHARED, SHARED, '.zencoder'],
  ['universal', 'Any other tool that reads .agents/skills', SHARED, config('agents/skills')],
];

export const AGENTS = TABLE.map(([id, name, projectDir, globalDir, ...signs]) => ({ id, name, projectDir, globalDir, signs }));

export const agentById = (id) => AGENTS.find((agent) => agent.id === id);

/** The folder where a tool reads skills, or null if it cannot install for all projects. */
export function skillsDir(agent, global, ctx) {
  const dir = global ? agent.globalDir : agent.projectDir;
  if (dir === null) return null;
  return typeof dir === 'function' ? dir(ctx) : path.join(global ? ctx.home : ctx.cwd, dir);
}

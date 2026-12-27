// The commands: install (default), update, remove, list.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { AGENTS, agentById, skillsDir } from './agents.mjs';
import { canAsk, createContext, detectAgents, hasClaudePlugin } from './detect.mjs';
import { loadSkills, readsShared, sync } from './install.mjs';
import { readManifest } from './manifest.mjs';
import { Cancelled, bold, confirm, dim, green, red, selectMany, selectOne, yellow } from './prompt.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RUN = 'npx ai-zero-to-hero@latest';

const HELP = `Install the AI Zero to Hero skills in your AI coding tools.

Usage: ${RUN} [command] [options]

Commands
  install            Choose skills and tools, then install (default)
  update             Bring installed skills to this version
  remove             Remove what this tool installed
  list               Show supported tools and what is installed

Options
  -a, --agent NAMES  Tools, separated by commas, such as claude-code,cursor
  -s, --skill NAMES  Skills, separated by commas (default: every skill)
      --all          Every skill, for every supported tool
  -g, --global       For all your projects
  -p, --project      For the current folder (default)
      --copy         Copy into each tool's folder instead of linking
      --dry-run      Show what would change, and change nothing
  -f, --force        Replace edited or conflicting skills, after a backup
  -y, --yes          Ask nothing; use the detected tools
  -h, --help
  -v, --version

Examples
  ${RUN}
  ${RUN} --agent claude-code,cursor
  ${RUN} --global --yes
  ${RUN} update`;

const OPTIONS = {
  agent: { type: 'string', short: 'a', multiple: true },
  skill: { type: 'string', short: 's', multiple: true },
  all: { type: 'boolean' },
  global: { type: 'boolean', short: 'g' },
  project: { type: 'boolean', short: 'p' },
  copy: { type: 'boolean' },
  'dry-run': { type: 'boolean' },
  force: { type: 'boolean', short: 'f' },
  yes: { type: 'boolean', short: 'y' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
};

class UsageError extends Error {}

const split = (values) => values && [...new Set(values.flatMap((value) => value.split(',')).map((value) => value.trim()).filter(Boolean))];
const union = (a, b) => [...new Set([...a, ...b])];
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function pick(names, known, what) {
  const unknown = names.filter((name) => !known.includes(name));
  if (unknown.length) throw new UsageError(`Unknown ${what}: ${unknown.join(', ')}. Run "${RUN} list" to see the names.`);
  if (!names.length) throw new UsageError(`Name at least one ${what}.`);
  return names;
}

function parse(argv) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true });
  } catch (error) {
    throw new UsageError(error.message);
  }
  const { values, positionals } = parsed;
  const [command = 'install', ...extra] = positionals;
  if (!['install', 'update', 'remove', 'list'].includes(command)) throw new UsageError(`Unknown command: ${command}`);
  if (extra.length) throw new UsageError(`Unexpected: ${extra.join(' ')}. Separate names with commas.`);
  if (values.global && values.project) throw new UsageError('Use --global or --project, not both.');
  if (values.all && (values.agent || values.skill)) throw new UsageError('--all already means every skill and tool. Leave out --agent and --skill.');
  return { command, ...values, agent: split(values.agent), skill: split(values.skill), dryRun: values['dry-run'] };
}

/** In the home folder, "this project" and "all projects" are the same place, so treat it as all projects. */
const atHome = (ctx) => path.relative(ctx.home, ctx.cwd) === '';
const place = (global, ctx) => (global ? 'all your projects' : `this project (${ctx.cwd})`);

function report({ results, backup }, { dryRun }) {
  const of = (action) => results.filter((result) => result.action === action);
  const skills = (list) => count(new Set(list.map((result) => result.skill)).size, 'skill');
  const words = dryRun
    ? { added: 'Would add', updated: 'Would update', removed: 'Would remove', unchanged: 'Already up to date:' }
    : { added: 'Added', updated: 'Updated', removed: 'Removed', unchanged: 'Already up to date:' };
  for (const [action, word] of Object.entries(words)) {
    const folders = Map.groupBy(of(action), (result) => path.dirname(result.path));
    for (const [folder, list] of folders) console.log(`${green('*')} ${word} ${skills(list)} ${dim(folder)}`);
  }
  for (const { path: item, reason } of of('kept')) console.log(`${yellow('!')} Left alone: ${item} (${reason})`);
  if (of('kept').length) console.log(dim('  To replace these, run the command again with --force. It saves a backup first.'));
  for (const { path: item, reason } of of('failed')) console.log(`${red('x')} Failed: ${item} (${reason})`);
  if (backup) console.log(`${green('*')} Backup saved in ${backup}`);
  return of('failed').length ? 1 : 0;
}

async function install(options, { ctx, source, version, ask }) {
  const every = Object.keys(source);
  const detected = detectAgents(ctx);
  if (!ask && !options.yes && !options.all && !options.agent) {
    throw new UsageError(`Nobody is here to answer questions. Choose the tools, for example:\n  ${RUN} --agent claude-code,cursor\nor use the detected tools (${detected.map((a) => a.id).join(', ') || 'none found'}):\n  ${RUN} --yes`);
  }
  const chosenSkills = options.skill && pick(options.skill, every, 'skill');
  const chosenAgents = options.agent && pick(options.agent, AGENTS.map((agent) => agent.id), 'tool').map(agentById);
  const asking = ask && !options.yes && !options.all;

  let skills = chosenSkills ?? every;
  if (asking && !chosenSkills) {
    skills = await selectMany({ title: 'Which skills?', noun: 'skills', items: every.map((name) => ({ value: name, label: name })), selected: every });
  }

  let global = options.global || (!options.project && atHome(ctx));
  if (asking && !options.global && !options.project && !atHome(ctx)) {
    global = await selectOne({
      title: 'Where?',
      items: [
        { value: false, label: 'This project', hint: ctx.cwd },
        { value: true, label: 'All my projects', hint: ctx.home },
      ],
    });
  }
  if (!global && atHome(ctx)) throw new UsageError('This is your home folder. Use --global, or run the command inside a project.');

  const manifest = readManifest(ctx, global);
  const usable = AGENTS.filter((agent) => skillsDir(agent, global, ctx) !== null);
  let agents;
  if (chosenAgents) {
    const refused = chosenAgents.filter((agent) => !usable.includes(agent));
    if (refused.length) throw new UsageError(`${refused.map((agent) => agent.name).join(', ')} can only be set up inside a project. Leave out --global.`);
    agents = chosenAgents;
  } else if (options.all) {
    agents = usable;
  } else if (asking) {
    const known = union(manifest?.agents ?? [], detected.map((agent) => agent.id));
    const order = [...usable].sort((a, b) => known.includes(b.id) - known.includes(a.id));
    const ids = await selectMany({
      title: 'Which AI tools?',
      noun: 'tools',
      selected: known.filter((id) => usable.includes(agentById(id))),
      items: order.map((agent) => ({
        value: agent.id,
        label: agent.name,
        hint: `${readsShared(agent, global, ctx) ? 'shared folder' : path.relative(global ? ctx.home : ctx.cwd, skillsDir(agent, global, ctx))}${detected.includes(agent) ? ', found on this computer' : ''}`,
      })),
    });
    agents = ids.map(agentById);
  } else {
    agents = detected.filter((agent) => usable.includes(agent));
    if (!agents.length) throw new UsageError(`No supported AI tool was found. Name one, for example: ${RUN} --agent cursor`);
  }

  // Naming tools or skills adds to an earlier install. Only choices made on screen can take something away.
  if (manifest && (!asking || chosenAgents)) agents = union(manifest.agents.map(agentById), agents);
  if (manifest && (!asking || chosenSkills)) skills = union(manifest.skills.filter((name) => every.includes(name)), skills);

  const plan = {
    ctx, global, agents, skills, source, version,
    everySkill: skills.length === every.length,
    copy: options.copy ?? manifest?.mode === 'copy',
    force: options.force,
  };
  console.log(`\n${bold(`${count(skills.length, 'skill')} for ${place(global, ctx)}`)}`);
  console.log(agents.length > 8 ? count(agents.length, 'tool') : agents.map((agent) => agent.name).join(', '));
  if (options.dryRun) return report(sync({ ...plan, dryRun: true }), options);
  if (asking) {
    const removed = sync({ ...plan, dryRun: true }).results.filter((result) => result.action === 'removed');
    if (removed.length) console.log(yellow(`This also removes ${count(removed.length, 'item')} you did not select.`));
    if (!(await confirm('Install now?'))) throw new Cancelled();
  }
  const code = report(sync(plan), options);
  if (agents.some((agent) => agent.id === 'claude-code') && hasClaudePlugin(ctx)) {
    console.log(yellow('! The Claude Code plugin of this pack is also installed, so skills will appear twice. Remove one of them.'));
  }
  if (!code) {
    console.log(`\nNext: restart your AI tool, then type /ask-ai-hero (in Codex, $ask-ai-hero).`);
    console.log(dim('Skills are instructions your AI tool will follow. Read them before you rely on them.'));
  }
  return code;
}

/** The places to act on: the one named by a flag, otherwise every place that has an install. */
function installs(options, ctx) {
  const scopes = options.global ? [true] : options.project ? [false] : atHome(ctx) ? [true] : [false, true];
  return scopes.map((global) => ({ global, manifest: readManifest(ctx, global) })).filter(({ manifest }) => manifest);
}

function nothingInstalled() {
  console.log(`Nothing is installed here by this tool. To install, run ${RUN}`);
  return 0;
}

function update(options, { ctx, source, version }) {
  if (options.agent || options.skill || options.all) throw new UsageError('update takes no --agent, --skill or --all. To add tools or skills, run install.');
  const every = Object.keys(source);
  const found = installs(options, ctx);
  if (!found.length) return nothingInstalled();
  let code = 0;
  for (const { global, manifest } of found) {
    console.log(bold(`${place(global, ctx)}: ${manifest.version} to ${version}`));
    const skills = manifest.everySkill ? every : manifest.skills.filter((name) => every.includes(name));
    const result = sync({
      ctx, global, skills, source, version,
      agents: manifest.agents.map(agentById),
      everySkill: manifest.everySkill,
      copy: options.copy ?? manifest.mode === 'copy',
      force: options.force,
      dryRun: options.dryRun,
    });
    code = Math.max(code, report(result, options));
  }
  return code;
}

async function remove(options, { ctx, source, version, ask }) {
  if (options.agent && options.skill) throw new UsageError('Remove tools or skills, one kind at a time.');
  const found = installs(options, ctx);
  if (!found.length) return nothingInstalled();
  if (found.length > 1 && !ask) throw new UsageError('Installed in this project and for all projects. Add --project or --global.');
  const { global, manifest } =
    found.length === 1
      ? found[0]
      : await selectOne({ title: 'Remove from where?', items: found.map((item) => ({ value: item, label: item.global ? 'All my projects' : 'This project' })) });
  const without = (names, all, what) => {
    if (!names) return all;
    return all.filter((name) => !pick(names, all, `installed ${what}`).includes(name));
  };
  const everything = !options.agent && !options.skill;
  const agents = everything ? [] : without(options.agent, manifest.agents, 'tool');
  const skills = everything ? [] : without(options.skill, manifest.skills, 'skill').filter((name) => source[name]);
  if (!options.yes && !options.dryRun) {
    if (!ask) throw new UsageError('Add --yes to confirm the removal.');
    const what = everything ? 'every skill this tool installed' : (options.agent ?? options.skill).join(', ');
    if (!(await confirm(`Remove ${what} from ${place(global, ctx)}?`))) throw new Cancelled();
  }
  const result = sync({
    ctx, global, skills, source, version,
    agents: agents.map(agentById),
    everySkill: manifest.everySkill && !options.skill,
    copy: manifest.mode === 'copy',
    force: options.force,
    dryRun: options.dryRun,
  });
  return report(result, options);
}

function list(options, { ctx, source, version }) {
  const detected = detectAgents(ctx);
  console.log(bold(`${Object.keys(source).length} skills in version ${version}`));
  console.log(Object.keys(source).join(', '));
  console.log(bold(`\n${AGENTS.length} supported tools (* found on this computer)`));
  const width = Math.max(...AGENTS.map((agent) => agent.id.length));
  for (const agent of AGENTS) {
    console.log(`${detected.includes(agent) ? green('*') : ' '} ${agent.id.padEnd(width)}  ${agent.name}${agent.globalDir ? '' : dim(' (project only)')}`);
  }
  console.log(bold('\nInstalled by this tool'));
  const found = installs(options, ctx);
  if (!found.length) console.log('Nothing here yet.');
  for (const { global, manifest } of found) {
    console.log(`${place(global, ctx)}: version ${manifest.version}, ${count(manifest.skills.length, 'skill')}, for ${manifest.agents.join(', ')}`);
  }
  return 0;
}

export async function main(argv, overrides = {}) {
  const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
  try {
    const options = parse(argv);
    if (options.help) return console.log(HELP) ?? 0;
    if (options.version) return console.log(version) ?? 0;
    const ctx = overrides.ctx ?? createContext();
    const tools = { ctx, version, source: overrides.source ?? loadSkills(path.join(ROOT, 'skills')), ask: canAsk(ctx) };
    return await { install, update, remove, list }[options.command](options, tools);
  } catch (error) {
    if (error instanceof Cancelled) {
      console.log('Cancelled. Nothing was changed.');
      return 130;
    }
    console.error(`${red('Error:')} ${error.message}`);
    if (error instanceof UsageError) console.error(dim(`Help: ${RUN} --help`));
    return 1;
  }
}

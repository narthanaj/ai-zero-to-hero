import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { AGENTS, agentById, skillsDir } from '../installer/agents.mjs';
import { createContext, detectAgents } from '../installer/detect.mjs';
import { loadSkills, sync } from '../installer/install.mjs';
import { manifestPath, readManifest } from '../installer/manifest.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = loadSkills(path.join(ROOT, 'skills'));
const every = Object.keys(source);

function setup(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ai hero ')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const home = path.join(root, 'home folder');
  const cwd = path.join(root, 'my project');
  fs.mkdirSync(home);
  fs.mkdirSync(cwd);
  const ctx = createContext({ home, cwd, env: {} });
  const run = (ids, extra = {}) =>
    sync({ ctx, global: false, agents: ids.map(agentById), skills: ['ask-ai-hero', 'build-agent'], source, version: '1.0.0', ...extra });
  return { ctx, home, cwd, run };
}
const actions = ({ results }) => [...new Set(results.map((r) => r.action))].sort();
const at = (cwd, ...parts) => path.join(cwd, ...parts);
const isLink = (file) => fs.lstatSync(file).isSymbolicLink();
const command = (args, { home, cwd }) =>
  spawnSync(process.execPath, [path.join(ROOT, 'installer/start.mjs'), ...args], {
    cwd, encoding: 'utf8', env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, HOME: home, USERPROFILE: home, NO_COLOR: '1' },
  });

test('the tool table has unique ids and usable folders', (t) => {
  const { ctx } = setup(t);
  assert.equal(new Set(AGENTS.map((a) => a.id)).size, AGENTS.length);
  for (const agent of AGENTS) {
    assert.ok(skillsDir(agent, false, ctx).startsWith(ctx.cwd), agent.id);
    if (agent.globalDir) assert.ok(skillsDir(agent, true, ctx).startsWith(ctx.home), agent.id);
  }
});

test('detects tools by their folders and environment variables', (t) => {
  const { ctx, home, cwd } = setup(t);
  assert.ok(!detectAgents(ctx).some((a) => ['claude-code', 'cursor'].includes(a.id)));
  fs.mkdirSync(at(home, '.cursor'));
  fs.mkdirSync(at(cwd, 'elsewhere'));
  const ids = detectAgents({ ...ctx, env: { CLAUDE_CONFIG_DIR: at(cwd, 'elsewhere') } }).map((a) => a.id);
  assert.ok(ids.includes('cursor') && ids.includes('claude-code'));
});

test('installs one shared copy with links, and running again changes nothing', (t) => {
  const { cwd, run } = setup(t);
  assert.deepEqual(actions(run(['cursor', 'claude-code'])), ['added']);
  assert.ok(!isLink(at(cwd, '.agents/skills/build-agent')));
  assert.ok(isLink(at(cwd, '.claude/skills/build-agent')));
  assert.equal(fs.readFileSync(at(cwd, '.claude/skills/build-agent/SKILL.md'), 'utf8'), source['build-agent']['SKILL.md'].toString());
  assert.deepEqual(actions(run(['cursor', 'claude-code'])), ['unchanged']);
});

test('--copy makes separate copies', (t) => {
  const { cwd, run } = setup(t);
  run(['cursor', 'claude-code'], { copy: true });
  assert.ok(!isLink(at(cwd, '.claude/skills/build-agent')));
});

test('copies when links are not possible', (t) => {
  const { ctx, cwd, run } = setup(t);
  ctx.symlink = () => { throw new Error('EPERM'); };
  assert.deepEqual(actions(run(['cursor', 'claude-code'])), ['added']);
  assert.ok(!isLink(at(cwd, '.claude/skills/build-agent')));
  assert.ok(fs.existsSync(at(cwd, '.claude/skills/build-agent/SKILL.md')));
});

test('keeps an edited skill, and --force replaces it after a backup', (t) => {
  const { cwd, run } = setup(t);
  run(['cursor']);
  const file = at(cwd, '.agents/skills/build-agent/SKILL.md');
  fs.appendFileSync(file, 'MY EDIT');
  const kept = run(['cursor']).results.find((r) => r.skill === 'build-agent');
  assert.equal(kept.action, 'kept');
  assert.match(fs.readFileSync(file, 'utf8'), /MY EDIT/);
  const { backup } = run(['cursor'], { force: true });
  assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /MY EDIT/);
  assert.match(fs.readFileSync(path.join(backup, 'shared/build-agent/SKILL.md'), 'utf8'), /MY EDIT/);
});

test('leaves a skill and a link it did not make alone, also on remove', (t) => {
  const { cwd, run } = setup(t);
  const mine = at(cwd, 'mine');
  fs.mkdirSync(mine);
  fs.writeFileSync(at(mine, 'SKILL.md'), 'mine');
  fs.mkdirSync(at(cwd, '.claude/skills/ask-ai-hero'), { recursive: true });
  fs.writeFileSync(at(cwd, '.claude/skills/ask-ai-hero/SKILL.md'), 'other');
  fs.symlinkSync(mine, at(cwd, '.claude/skills/build-agent'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.deepEqual(actions(run(['claude-code'])), ['kept']);
  run([], { skills: [] });
  assert.equal(fs.readFileSync(at(mine, 'SKILL.md'), 'utf8'), 'mine');
  assert.deepEqual(fs.readdirSync(mine), ['SKILL.md']);
  assert.equal(fs.readFileSync(at(cwd, '.claude/skills/ask-ai-hero/SKILL.md'), 'utf8'), 'other');
  assert.ok(isLink(at(cwd, '.claude/skills/build-agent')));
});

test('update changes old files and drops skills that no longer ship', (t) => {
  const { cwd, run } = setup(t);
  const older = { ...source, 'ask-ai-hero': { 'SKILL.md': Buffer.from('old') }, 'old-skill': { 'SKILL.md': Buffer.from('gone') } };
  run(['cursor', 'claude-code'], { source: older, skills: ['ask-ai-hero', 'old-skill'] });
  const result = run(['cursor', 'claude-code'], { skills: ['ask-ai-hero', 'build-agent'] });
  assert.deepEqual(actions(result), ['added', 'removed', 'unchanged', 'updated']);
  assert.deepEqual(fs.readdirSync(at(cwd, '.agents/skills')).sort(), ['ask-ai-hero', 'build-agent']);
  assert.deepEqual(fs.readdirSync(at(cwd, '.claude/skills')).sort(), ['ask-ai-hero', 'build-agent']);
});

test('remove deletes only its own files and leaves no trace', (t) => {
  const { cwd, run } = setup(t);
  run(['cursor', 'claude-code']);
  fs.writeFileSync(at(cwd, '.claude/settings.json'), '{}');
  run([], { skills: [] });
  assert.deepEqual(fs.readdirSync(cwd), ['.claude']);
  assert.deepEqual(fs.readdirSync(at(cwd, '.claude')), ['settings.json']);
});

test('dry run writes nothing', (t) => {
  const { cwd, run } = setup(t);
  assert.deepEqual(actions(run(['cursor', 'claude-code'], { dryRun: true })), ['added']);
  assert.deepEqual(fs.readdirSync(cwd), []);
});

test('a failed write is reported and leaves the old copy in place', (t) => {
  const { cwd, run } = setup(t);
  run(['cursor']);
  const broken = { ...source, 'build-agent': { 'SKILL.md': source['build-agent']['SKILL.md'], 'SKILL.md/x': Buffer.from('x') } };
  const failed = run(['cursor'], { source: broken }).results.find((r) => r.skill === 'build-agent');
  assert.equal(failed.action, 'failed');
  assert.equal(fs.readFileSync(at(cwd, '.agents/skills/build-agent/SKILL.md'), 'utf8'), source['build-agent']['SKILL.md'].toString());
  assert.deepEqual(fs.readdirSync(at(cwd, '.agents/skills')).sort(), ['ask-ai-hero', 'build-agent']);
});

test('a changed line ending is not an edit', (t) => {
  const { cwd, run } = setup(t);
  run(['cursor']);
  const file = at(cwd, '.agents/skills/build-agent/SKILL.md');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r?\n/g, '\r\n'));
  assert.deepEqual(actions(run(['cursor'])), ['unchanged']);
});

test('refuses a record with a path in a skill name', (t) => {
  const { ctx, run } = setup(t);
  run(['cursor']);
  const file = manifestPath(ctx, false);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  data.entries.shared['../../victim'] = { kind: 'copy', files: {} };
  fs.writeFileSync(file, JSON.stringify(data));
  assert.throws(() => readManifest(ctx, false), /invalid skill name/);
});

test('works when a tool folder is itself a link to the shared folder', (t) => {
  const { cwd, run } = setup(t);
  fs.mkdirSync(at(cwd, '.agents/skills'), { recursive: true });
  fs.mkdirSync(at(cwd, '.claude'));
  fs.symlinkSync(at(cwd, '.agents/skills'), at(cwd, '.claude/skills'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.deepEqual(actions(run(['cursor', 'claude-code'])), ['added']);
  assert.ok(!isLink(at(cwd, '.agents/skills/build-agent')));
});

test('command: every skill for every tool, then list, update and remove', (t) => {
  const dirs = setup(t);
  const added = command(['--all'], dirs);
  assert.equal(added.status, 0, added.stderr + added.stdout);
  for (const agent of AGENTS) {
    const dir = skillsDir(agent, false, dirs.ctx);
    assert.deepEqual(fs.readdirSync(dir).sort(), every, agent.id);
    for (const name of every) assert.ok(fs.existsSync(path.join(dir, name, 'SKILL.md')));
  }
  assert.match(command(['list'], dirs).stdout, /this project .*19 skills/);
  assert.match(command(['update'], dirs).stdout, /Already up to date/);
  assert.equal(command(['remove'], dirs).status, 1);
  assert.equal(command(['remove', '--yes'], dirs).status, 0);
  assert.deepEqual(fs.readdirSync(dirs.cwd), []);
});

test('command: naming another tool adds to the install, and one tool can be removed', (t) => {
  const dirs = setup(t);
  command(['-a', 'claude-code', '-s', 'build-agent'], dirs);
  command(['-a', 'cursor', '-s', 'build-evals'], dirs);
  const both = ['build-agent', 'build-evals'];
  assert.deepEqual(fs.readdirSync(at(dirs.cwd, '.claude/skills')).sort(), both);
  assert.deepEqual(fs.readdirSync(at(dirs.cwd, '.agents/skills')).sort(), both);
  assert.equal(command(['remove', '-a', 'claude-code', '-y'], dirs).status, 0);
  assert.ok(!fs.existsSync(at(dirs.cwd, '.claude')));
  assert.deepEqual(fs.readdirSync(at(dirs.cwd, '.agents/skills')).sort(), both);
});

test('command: never waits without a terminal, and explains mistakes', (t) => {
  const dirs = setup(t);
  assert.match(command([], dirs).stderr, /--agent claude-code,cursor/);
  assert.match(command(['-a', 'nope'], dirs).stderr, /Unknown tool: nope/);
  assert.match(command(['-g', '-a', 'replit'], dirs).stderr, /only be set up inside a project/);
  assert.match(command(['-p', '-a', 'cursor'], { ...dirs, cwd: dirs.home }).stderr, /home folder/);
  assert.deepEqual(fs.readdirSync(dirs.cwd), []);
});

test('command: --global installs in the home folder', (t) => {
  const dirs = setup(t);
  assert.equal(command(['-g', '-a', 'claude-code,cursor'], dirs).status, 0);
  assert.deepEqual(fs.readdirSync(at(dirs.home, '.claude/skills')).sort(), every);
  assert.deepEqual(fs.readdirSync(dirs.cwd), []);
});

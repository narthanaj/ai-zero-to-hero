// Makes the skill folders on disk match a wanted state. Install, update and remove are all one call to sync().
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { AGENTS, SHARED, agentById, skillsDir } from './agents.mjs';
import { PACKAGE, baseDir, emptyManifest, readManifest, writeManifest } from './manifest.mjs';

const IGNORED = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);
// Git may change line endings in a shared project, and that is not an edit.
const hash = (data) => createHash('sha256').update(data.toString('utf8').replaceAll('\r\n', '\n')).digest('hex');

const lstat = (file) => fs.lstatSync(file, { throwIfNoEntry: false });

/** Every file under dir as { 'a/b.md': value }. Anything that is not a plain file is kept, so it counts as an edit. */
function readTree(dir, value, prefix = '') {
  const files = {};
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) Object.assign(files, readTree(full, value, `${prefix}${entry.name}/`));
    else files[prefix + entry.name] = entry.isFile() ? value(fs.readFileSync(full)) : 'not a plain file';
  }
  return files;
}

export function loadSkills(dir) {
  const skills = {};
  for (const name of fs.readdirSync(dir).sort()) {
    if (fs.existsSync(path.join(dir, name, 'SKILL.md'))) skills[name] = readTree(path.join(dir, name), (data) => data);
  }
  return skills;
}

/** Eve accepts only a few frontmatter fields, so its copy keeps just the name and description. */
function forEve(files) {
  const text = files['SKILL.md'].toString('utf8').replaceAll('\r\n', '\n');
  const [, head, body] = text.match(/^---\n([\s\S]*?\n)---\n([\s\S]*)$/);
  const kept = head.split('\n').filter((line) => /^(name|description):/.test(line));
  return { ...files, 'SKILL.md': Buffer.from(`---\n${kept.join('\n')}\n---\n${body}`) };
}

const hashes = (files) => Object.fromEntries(Object.entries(files).map(([name, data]) => [name, hash(data)]));
const same = (a, b) => {
  const names = Object.keys(a);
  return names.length === Object.keys(b).length && names.every((name) => a[name] === b[name]);
};

/** The real location of a path whose last parts may not exist yet. */
function realPath(target) {
  const missing = [];
  let current = target;
  while (true) {
    try {
      return path.join(fs.realpathSync(current), ...missing);
    } catch {
      const parent = path.dirname(current);
      if (parent === current) return target;
      missing.unshift(path.basename(current));
      current = parent;
    }
  }
}

const sharedDir = (ctx, global) => path.join(baseDir(ctx, global), SHARED);

/** Tools that read the same folder share one key: 'shared', or the first such tool in the table. */
function keyOf(agent, global, ctx) {
  const dir = skillsDir(agent, global, ctx);
  if (dir === null) return null;
  const real = realPath(dir);
  if (real === realPath(sharedDir(ctx, global))) return 'shared';
  return AGENTS.find((other) => {
    const otherDir = skillsDir(other, global, ctx);
    return otherDir !== null && realPath(otherDir) === real;
  }).id;
}

const dirOf = (key, global, ctx) => (key === 'shared' ? sharedDir(ctx, global) : skillsDir(agentById(key), global, ctx));

export const readsShared = (agent, global, ctx) => keyOf(agent, global, ctx) === 'shared';

/** Which folders to fill, and how. One folder alone gets plain copies; otherwise the shared folder is the original. */
function targetsFor(agents, { ctx, global, copy, keepShared }) {
  const keys = [...new Set(agents.map((agent) => keyOf(agent, global, ctx)))].filter((key) => key !== null);
  if (!keys.length) return new Map();
  const linked = keys.filter((key) => key !== 'shared' && key !== 'eve');
  const needsShared = keys.includes('shared') || (!copy && (linked.length > 1 || (keepShared && linked.length > 0)));
  const targets = new Map(needsShared ? [['shared', 'copy']] : []);
  for (const key of keys) {
    if (key !== 'shared') targets.set(key, needsShared && !copy && key !== 'eve' ? 'link' : 'copy');
  }
  return targets;
}

function inspect(dest, sharedDest) {
  const stats = lstat(dest);
  if (!stats) return { type: 'absent' };
  if (stats.isSymbolicLink()) {
    const target = path.resolve(realPath(path.dirname(dest)), fs.readlinkSync(dest));
    return { type: 'link', toShared: dest !== sharedDest && realPath(target) === realPath(sharedDest) };
  }
  return stats.isDirectory() ? { type: 'dir', files: readTree(dest, hash) } : { type: 'file' };
}

/** Why an existing item must be left alone, or null if this tool may replace it. */
function blocker(found, record, wanted) {
  if (found.type === 'absent') return null;
  if (found.type === 'link') return found.toShared ? null : 'a link this tool did not make';
  if (found.type === 'file') return 'a file with the same name';
  if (wanted && same(found.files, wanted)) return null;
  if (record?.kind !== 'copy') return 'a skill with the same name that this tool did not install';
  return same(found.files, record.files) ? null : 'you edited it';
}

function rename(from, to) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return fs.renameSync(from, to);
    } catch (error) {
      // Virus scanners on Windows can hold a new folder for a moment.
      if (attempt === 5 || !['EPERM', 'EBUSY', 'EACCES'].includes(error.code) || process.platform !== 'win32') throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50 * attempt);
    }
  }
}

function discard(item) {
  const stats = lstat(item);
  if (!stats) return;
  if (stats.isSymbolicLink()) fs.unlinkSync(item);
  else fs.rmSync(item, { recursive: true, force: true, maxRetries: 3 });
}

/** Build the new item beside the old one, then swap. If anything fails, the old one is still in place. */
function replace(dest, build) {
  const parent = path.dirname(dest);
  fs.mkdirSync(parent, { recursive: true });
  const fresh = path.join(parent, `.${PACKAGE}-${process.pid}-${path.basename(dest)}`);
  const old = `${fresh}-old`;
  try {
    const result = build(fresh);
    if (lstat(dest)) rename(dest, old);
    try {
      rename(fresh, dest);
    } catch (error) {
      if (lstat(old)) rename(old, dest);
      throw error;
    }
    return result;
  } finally {
    discard(fresh);
    if (lstat(dest)) discard(old);
  }
}

function writeCopy(files) {
  return (dir) => {
    for (const [name, data] of Object.entries(files)) {
      const file = path.join(dir, ...name.split('/'));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, data);
    }
    return { kind: 'copy', files: hashes(files) };
  };
}

function writeLink(sharedDest, files, ctx) {
  return (link) => {
    const symlink = ctx.symlink ?? fs.symlinkSync;
    const windows = process.platform === 'win32';
    const target = windows ? path.resolve(sharedDest) : path.relative(realPath(path.dirname(link)), realPath(sharedDest));
    try {
      symlink(target, link, windows ? 'junction' : 'dir'); // Junctions need no administrator rights.
      return { kind: 'link' };
    } catch {
      return writeCopy(files)(link);
    }
  };
}

function backUp(dest, key, skill, folder) {
  const target = path.join(folder, key, skill);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (lstat(dest).isSymbolicLink()) fs.writeFileSync(`${target}.link.txt`, `${fs.readlinkSync(dest)}\n`);
  else fs.cpSync(dest, target, { recursive: true, verbatimSymlinks: true });
}

/**
 * Bring disk in line with the wanted tools and skills.
 * Returns { results: [{ action, key, skill, path, reason? }], backup }. Actions: added, updated, unchanged,
 * removed, kept (left alone, see reason) and failed.
 */
export function sync({ ctx, global, agents, skills, everySkill = false, copy = false, force = false, dryRun = false, source, version }) {
  const manifest = readManifest(ctx, global) ?? emptyManifest();
  const targets = targetsFor(agents, { ctx, global, copy, keepShared: Boolean(manifest.entries.shared) });
  const backup = path.join(baseDir(ctx, global), '.agents', `${PACKAGE}-backup`, new Date().toISOString().replace(/[:.]/g, '-'));
  const results = [];
  let backedUp = false;

  const attempt = (key, skill, wantedKind) => {
    const dest = path.join(dirOf(key, global, ctx), skill);
    const sharedDest = path.join(sharedDir(ctx, global), skill);
    const report = (action, reason) => results.push({ action, key, skill, path: dest, ...(reason && { reason }) });
    const recordAs = (record) => ((manifest.entries[key] ??= {})[skill] = record);
    try {
      const record = manifest.entries[key]?.[skill];
      const files = wantedKind && (key === 'eve' ? forEve(source[skill]) : source[skill]);
      const wanted = files && hashes(files);
      const found = inspect(dest, sharedDest);
      const reason = blocker(found, record, wanted);
      if (reason && !force) return report('kept', reason);

      if (!wantedKind) {
        if (reason && !dryRun) {
          backUp(dest, key, skill, backup);
          backedUp = true;
        }
        if (!dryRun) {
          discard(dest);
          delete manifest.entries[key][skill];
        }
        return found.type === 'absent' ? undefined : report('removed');
      }
      if (wantedKind === 'link' && !dryRun && !manifest.entries.shared?.[skill]) {
        return report('kept', `the shared copy in ${SHARED} could not be installed`);
      }
      const upToDate = wantedKind === 'link' ? found.type === 'link' && found.toShared : found.type === 'dir' && same(found.files, wanted);
      if (upToDate) {
        recordAs(wantedKind === 'link' ? { kind: 'link' } : { kind: 'copy', files: wanted });
        return report('unchanged');
      }
      if (!dryRun) {
        if (reason) {
          backUp(dest, key, skill, backup);
          backedUp = true;
        }
        recordAs(replace(dest, wantedKind === 'link' ? writeLink(sharedDest, files, ctx) : writeCopy(files)));
      }
      return report(found.type === 'absent' ? 'added' : 'updated');
    } catch (error) {
      return report('failed', error.message);
    }
  };

  // The shared folder comes first, because links point at it. It is also cleaned up last.
  for (const [key, kind] of targets) for (const skill of skills) attempt(key, skill, kind);
  const recorded = Object.keys(manifest.entries).sort((a, b) => (a === 'shared') - (b === 'shared'));
  for (const key of recorded) {
    for (const skill of Object.keys(manifest.entries[key])) {
      if (!targets.has(key) || !skills.includes(skill)) attempt(key, skill, null);
    }
    if (!dryRun && !Object.keys(manifest.entries[key]).length) {
      delete manifest.entries[key];
      if (!global) removeIfEmpty(dirOf(key, global, ctx));
    }
  }

  if (!dryRun) {
    Object.assign(manifest, { version, mode: copy ? 'copy' : 'link', everySkill, agents: agents.map((agent) => agent.id), skills });
    writeManifest(ctx, global, manifest);
    if (!global) removeIfEmpty(path.join(baseDir(ctx, global), '.agents', 'skills'));
  }
  return { results, backup: backedUp ? backup : null };
}

/** Remove a project's skills folder and its parent, such as .claude, but only if nothing is left in them. */
function removeIfEmpty(dir) {
  for (const folder of [dir, path.dirname(dir)]) {
    try {
      fs.rmdirSync(folder);
    } catch (error) {
      if (error.code !== 'ENOENT') return;
    }
  }
}

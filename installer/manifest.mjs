// The record of what this tool installed. It is what makes update and remove safe.
//
// A project's record can be committed and shared, so it is untrusted input: it holds tool names, skill names
// and hashes, never folder paths. Folders always come from the table in agents.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { agentById } from './agents.mjs';

export const PACKAGE = 'ai-zero-to-hero';
const SCHEMA = 1;
const SKILL_NAME = /^[a-z0-9][a-z0-9-]{0,63}$/;

export const baseDir = (ctx, global) => (global ? ctx.home : ctx.cwd);
export const manifestPath = (ctx, global) => path.join(baseDir(ctx, global), '.agents', `${PACKAGE}.json`);

export const emptyManifest = () => ({ schema: SCHEMA, package: PACKAGE, version: null, mode: 'link', everySkill: false, agents: [], skills: [], entries: {} });

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const strings = (value) => Array.isArray(value) && value.every((item) => typeof item === 'string');

function problem(data) {
  if (!isObject(data) || data.package !== PACKAGE) return 'it is not a record written by this tool';
  if (data.schema !== SCHEMA) return 'it was written by a different version of this tool';
  if (typeof data.version !== 'string' || !strings(data.agents) || !strings(data.skills) || !isObject(data.entries)) return 'fields are missing';
  const unknown = [...data.agents, ...Object.keys(data.entries).filter((key) => key !== 'shared')].find((id) => !agentById(id));
  if (unknown) return `it names an unknown tool, ${JSON.stringify(unknown)}`;
  const names = [...data.skills, ...Object.values(data.entries).flatMap((skills) => (isObject(skills) ? Object.keys(skills) : ['']))];
  if (!names.every((name) => SKILL_NAME.test(name))) return 'it has an invalid skill name';
  const records = Object.values(data.entries).flatMap((skills) => Object.values(skills));
  if (!records.every((r) => isObject(r) && (r.kind === 'link' || (r.kind === 'copy' && isObject(r.files))))) return 'it has an invalid entry';
  return null;
}

export function readManifest(ctx, global) {
  const file = manifestPath(ctx, global);
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Cannot read ${file}: it is not valid JSON. Fix or delete it, then try again.`);
  }
  const reason = problem(data);
  if (reason) throw new Error(`Cannot use ${file}: ${reason}. Use the latest version of this tool, or delete the file.`);
  return data;
}

export function writeManifest(ctx, global, manifest) {
  const file = manifestPath(ctx, global);
  if (!Object.values(manifest.entries).some((skills) => Object.keys(skills).length)) {
    fs.rmSync(file, { force: true });
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(manifest, null, 2)}\n`);
  fs.renameSync(temporary, file);
}

#!/usr/bin/env node
const major = Number(process.versions.node.split('.')[0]);
if (major < 22) {
  console.error(`ai-zero-to-hero needs Node.js 22 or later. You have ${process.versions.node}. Get it from https://nodejs.org`);
  process.exitCode = 1;
} else {
  const { main } = await import('./cli.mjs');
  process.exitCode = await main(process.argv.slice(2));
}

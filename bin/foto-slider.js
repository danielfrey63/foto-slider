#!/usr/bin/env node
/*
  foto-slider CLI
  Usage:
    foto-slider [--port|-p <port>]
  Behavior:
    Starts Next.js dev server on the given port (default 8765).
*/
const { spawn } = require('node:child_process');
const path = require('node:path');

const args = process.argv.slice(2);
let port = 8765;
const passThrough = [];

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--port' || a === '-p') {
    const val = args[i + 1];
    if (val && !val.startsWith('-')) { port = Number(val) || 8765; i++; }
    continue;
  }
  // allow unknown flags to pass through to next if needed
  passThrough.push(a);
}

// Ensure we run from the project root (bin/..)
const projectRoot = path.resolve(__dirname, '..');
process.chdir(projectRoot);

const npmCmd = process.platform === 'win32' ? 'npm' : 'npm';
const npmArgs = ['run', 'dev', '--', '-p', String(port), ...passThrough];

const child = spawn(npmCmd, npmArgs, {
  stdio: 'inherit',
  env: process.env,
  cwd: projectRoot,
  shell: true // fixes spawn EINVAL on Windows and resolves npm on PATH
});
child.on('exit', (code) => process.exit(code ?? 0));

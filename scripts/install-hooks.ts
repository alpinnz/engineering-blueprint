#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { PACKAGE_ROOT as root } from '../src/package-root.js';

function normalizePath(value: string): string {
  const resolvedPath = path.resolve(value);
  return process.platform === 'win32' ? resolvedPath.toLowerCase() : resolvedPath;
}

function installPreCommitHook() {
  const repositoryRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], {
    cwd: root,
    encoding: 'utf8',
  }).trim();
  if (normalizePath(repositoryRoot) !== normalizePath(root)) {
    throw new Error('Run this command from the Engineering Blueprint repository.');
  }

  const hookDirectory = path.join(root, '.githooks');
  if (!fs.existsSync(path.join(hookDirectory, 'pre-commit'))) {
    throw new Error('The repository pre-commit hook is missing.');
  }

  execFileSync('git', ['config', '--local', 'core.hooksPath', hookDirectory], {
    cwd: root,
    stdio: 'inherit',
  });
  console.log(`Installed repository hooks from ${hookDirectory}`);
}

try {
  installPreCommitHook();
} catch (error) {
  console.error(
    `Hook installation failed: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exitCode = 1;
}

#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeGitHubRepository } from './release-helpers.mjs';
import { main as runReleaseCheck } from './release-check.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

function checkCurrentReleaseMetadata() {
  const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const repository = normalizeGitHubRepository(packageJson.repository?.url);
  if (!repository) {
    console.error('RELEASE CHECK FAILED: package.json must identify a GitHub owner/repository.');
    return 1;
  }

  return runReleaseCheck(['--tag', `v${packageJson.version}`, '--repo', repository]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = checkCurrentReleaseMetadata();
  } catch (error) {
    console.error(`RELEASE CHECK FAILED: ${error.message}`);
    process.exitCode = 1;
  }
}

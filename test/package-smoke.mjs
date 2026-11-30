/**
 * End-to-end offline smoke test of the exact npm tarball (no external accounts).
 * Uses npm pack -> local offline npm install -> executes published CLI entrypoint.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'engineering-blueprint-smoke-'));
function exec(command, args, cwd, extra = {}) {
  const run = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
    timeout: 120000,
    windowsHide: true,
    ...extra,
  });
  if (run.error || run.status !== 0)
    throw new Error(
      `Command failed: ${command} ${args.join(' ')}\n${run.error?.message || run.stderr || run.stdout}`,
    );
  return run.stdout;
}
function npm(args, cwd) {
  // npm run injects npm_execpath, which works without shell quoting on Windows.
  const npmCli = process.env.npm_execpath;
  if (!npmCli || !fs.existsSync(npmCli)) {
    throw new Error('Run this smoke test through `npm run smoke` so npm_execpath is available.');
  }
  return exec(process.execPath, [npmCli, ...args], cwd);
}
try {
  console.log('Packing npm artifact...');
  const pack = JSON.parse(npm(['pack', '--json', '--pack-destination', tmp], root));
  assert.equal(pack.length, 1);
  const archive = path.join(tmp, pack[0].filename);
  assert.ok(fs.existsSync(archive));
  const install = path.join(tmp, 'sandbox');
  fs.mkdirSync(install);
  fs.writeFileSync(
    path.join(install, 'package.json'),
    '{"private":true,"name":"blueprint-smoke"}\n',
  );
  console.log('Installing packed archive offline...');
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', archive], install);
  const pkg = path.join(install, 'node_modules', 'create-engineering-blueprint');
  const script = path.join(pkg, 'bin', 'create-engineering-blueprint.mjs');
  assert.ok(
    fs.existsSync(path.join(pkg, 'docs', 'NPM_PUBLISHING.md')),
    'published package includes docs/',
  );
  assert.ok(
    fs.existsSync(path.join(pkg, 'examples', 'blueprint.config.json')),
    'published package includes example config',
  );
  const version = exec(process.execPath, [script, '--version'], install).trim();
  assert.equal(version, '3.4.0');
  const target = path.join(tmp, 'my-go-service');
  const result = JSON.parse(
    exec(
      process.execPath,
      [
        script,
        'inject',
        '--target',
        target,
        '--framework',
        'go',
        '--tools',
        'claude,codex',
        '--create-target',
        '--apply',
        '--json',
      ],
      install,
    ),
  );
  assert.equal(result.applied, true);
  assert.ok(result.summary.create >= 58);
  assert.ok(fs.existsSync(path.join(target, 'AGENTS.md')));
  assert.ok(fs.existsSync(path.join(target, 'CLAUDE.md')));
  assert.ok(fs.existsSync(path.join(target, 'docs', 'operations', 'BACKUP_RESTORE.md')));
  const check = JSON.parse(
    exec(process.execPath, [script, 'validate', '--target', target, '--json'], install),
  );
  assert.equal(check.healthy, true);
  console.log(
    `PACKAGED SMOKE PASS: ${version}, created=${result.summary.create}, managed=${check.counts.clean}`,
  );
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

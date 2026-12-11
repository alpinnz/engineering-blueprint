import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'engineering-blueprint-smoke-'));

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
    timeout: 120000,
    windowsHide: true,
  });
  if (result.error || result.status !== 0) {
    throw new Error(
      `Command failed: ${command} ${args.join(' ')}\n${result.error?.message || result.stderr}`,
    );
  }
  return result.stdout;
}

function npm(args, cwd) {
  const npmCli = process.env.npm_execpath;
  if (!npmCli || !fs.existsSync(npmCli))
    throw new Error('Run through npm to provide npm_execpath.');
  return run(process.execPath, [npmCli, ...args], cwd);
}

try {
  const pack = JSON.parse(npm(['pack', '--json', '--pack-destination', tempRoot], root));
  assert.equal(pack.length, 1);
  const archive = path.join(tempRoot, pack[0].filename);
  const sandbox = path.join(tempRoot, 'sandbox');
  fs.mkdirSync(sandbox);
  fs.writeFileSync(
    path.join(sandbox, 'package.json'),
    '{"private":true,"name":"blueprint-smoke"}\n',
  );
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', archive], sandbox);

  const packageRoot = path.join(sandbox, 'node_modules', 'create-engineering-blueprint');
  const cli = path.join(packageRoot, 'bin', 'create-engineering-blueprint.mjs');
  assert.ok(fs.existsSync(path.join(packageRoot, 'cross-client', 'artifacts.mjs')));
  assert.ok(fs.existsSync(path.join(packageRoot, 'mcp-server', 'server.mjs')));
  assert.equal(run(process.execPath, [cli, '--version'], sandbox).trim(), '4.0.0');

  const target = path.join(tempRoot, 'project');
  fs.mkdirSync(target);
  const plan = JSON.parse(
    run(
      process.execPath,
      [
        cli,
        'setup',
        '--target',
        target,
        '--framework',
        'react',
        '--language',
        'typescript',
        '--agents',
        'reviewer',
        '--skills',
        'testing-strategy',
        '--clients',
        'codex',
        '--json',
      ],
      sandbox,
    ),
  );
  assert.equal(plan.applied, false);
  assert.ok(
    plan.changes.some((change) => change.path === 'AGENTS.md' && change.status === 'create'),
  );
  assert.equal(fs.existsSync(path.join(target, 'AGENTS.md')), false);
  console.log('PACKAGED TOOLKIT SMOKE PASS');
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

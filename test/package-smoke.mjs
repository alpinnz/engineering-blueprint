import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'engineering-blueprint-smoke-'));

function run(command, args, cwd, input) {
  const result = spawnSync(command, args, {
    cwd,
    input,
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
  const packageJson = JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(packageJson.bin), ['engineering-blueprint-mcp']);
  assert.equal(fs.existsSync(path.join(packageRoot, 'src')), false);
  assert.equal(fs.existsSync(path.join(packageRoot, 'bin')), false);
  assert.ok(fs.existsSync(path.join(packageRoot, 'cross-client', 'artifacts.mjs')));
  assert.ok(fs.existsSync(path.join(packageRoot, '.codex', 'rules', 'security.md')));
  assert.ok(fs.existsSync(path.join(packageRoot, 'profiles', 'react', 'FRAMEWORK_GUIDE.md')));

  const server = path.join(packageRoot, 'mcp-server', 'server.mjs');
  const requests = [
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'smoke', version: '1' },
      },
    },
    { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
    {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'blueprint_list_artifacts', arguments: { kind: 'agent' } },
    },
  ];
  const responses = run(
    process.execPath,
    [server],
    sandbox,
    requests.map((request) => JSON.stringify(request)).join('\n') + '\n',
  )
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
  assert.equal(responses.length, 3);
  assert.ok(responses[1].result.tools.some((tool) => tool.name === 'blueprint_compose_bundle'));
  assert.match(responses[2].result.content[0].text, /reviewer/);
  console.log(`PACKAGED MCP SMOKE PASS: ${packageJson.version}`);
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

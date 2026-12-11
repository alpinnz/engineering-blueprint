import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
test('MCP server initializes and exposes existing resources without writes', async () => {
  const child = spawn(process.execPath, [path.join(root, 'mcp-server/server.mjs')], {
    cwd: root,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.setEncoding('utf8');
  const messages = [];
  const done = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('timeout')), 3000);
    child.stdout.on('data', (data) => {
      output += data;
      let i;
      while ((i = output.indexOf('\n')) >= 0) {
        let line = output.slice(0, i);
        output = output.slice(i + 1);
        if (line) messages.push(JSON.parse(line));
      }
      if (messages.length === 4) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.on('error', reject);
  });
  for (const [id, method, params] of [
    [
      1,
      'initialize',
      {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'test', version: '1' },
      },
    ],
    [2, 'tools/list', {}],
    [3, 'resources/list', {}],
    [4, 'tools/call', { name: 'blueprint_list_profiles', arguments: {} }],
  ])
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  try {
    await done;
    assert.equal(messages[0].result.serverInfo.name, 'engineering-blueprint');
    assert(messages[1].result.tools.some((x) => x.name === 'blueprint_compose_bundle'));
    assert(messages[2].result.resources.some((x) => x.uri === 'blueprint://rules/security'));
    assert(messages[3].result.content[0].text.includes('react'));
  } finally {
    child.kill();
  }
});

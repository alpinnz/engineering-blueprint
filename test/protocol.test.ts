import assert from 'node:assert/strict';
import test from 'node:test';
import { createMcpProtocol } from '../src/mcp/protocol.js';
import type { McpProtocol } from '../src/mcp/protocol.js';

function composeClientBundle(protocol: McpProtocol, id: number): { clients: string[] } {
  const response = protocol.dispatchMcpRequest({
    jsonrpc: '2.0',
    id,
    method: 'tools/call',
    params: { name: 'blueprint_compose_bundle', arguments: { include: ['instructions'] } },
  });
  assert.ok(response && response.result);
  const result = response.result as { content: { text: string }[] };
  return JSON.parse(result.content[0].text) as { clients: string[] };
}

test('protocol instances keep client selection separate', () => {
  const codex = createMcpProtocol({ serverVersion: '1.0.0' });
  const claude = createMcpProtocol({ serverVersion: '1.0.0' });

  codex.dispatchMcpRequest({
    id: 1,
    method: 'initialize',
    params: { clientInfo: { name: 'Codex' } },
  });
  claude.dispatchMcpRequest({
    id: 1,
    method: 'initialize',
    params: { clientInfo: { name: 'Claude Code' } },
  });

  assert.deepEqual(composeClientBundle(codex, 2).clients, ['codex']);
  assert.deepEqual(composeClientBundle(claude, 2).clients, ['claude']);
  assert.deepEqual(composeClientBundle(createMcpProtocol({ serverVersion: '1.0.0' }), 2).clients, [
    'portable',
  ]);
});

test('protocol rejects missing server version and invalid tool arguments', () => {
  assert.throws(() => createMcpProtocol({ serverVersion: '' }), /server version is required/);

  const protocol = createMcpProtocol({ serverVersion: '1.0.0' });
  const response = protocol.dispatchMcpRequest({
    id: 1,
    method: 'tools/call',
    params: { name: 'blueprint_list_rules', arguments: [] as never },
  });
  assert.match(JSON.stringify(response?.result), /Tool arguments must be an object/);
});

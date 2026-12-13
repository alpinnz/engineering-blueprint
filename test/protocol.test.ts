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
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { clientInfo: { name: 'Codex' } },
  });
  claude.dispatchMcpRequest({
    jsonrpc: '2.0',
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
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name: 'blueprint_list_rules', arguments: [] as never },
  });
  assert.match(JSON.stringify(response?.result), /Tool arguments must be an object/);
});

test('modern discovery and per-request metadata preserve legacy initialization', () => {
  const protocol = createMcpProtocol({ serverVersion: '1.0.0' });
  const discover = protocol.dispatchMcpRequest({
    jsonrpc: '2.0',
    id: 1,
    method: 'server/discover',
    params: {},
  });
  assert.deepEqual((discover?.result as { supportedVersions: string[] }).supportedVersions, [
    '2026-07-28',
  ]);
  assert.equal((discover?.result as { resultType: string }).resultType, 'complete');

  const modern = protocol.dispatchMcpRequest({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/call',
    params: {
      name: 'blueprint_compose_bundle',
      arguments: { include: ['instructions'] },
      _meta: {
        'io.modelcontextprotocol/protocolVersion': '2026-07-28',
        'io.modelcontextprotocol/clientInfo': { name: 'Claude Code', version: '1.0.0' },
      },
    },
  });
  const modernResult = modern?.result as { resultType: string; content: { text: string }[] };
  assert.equal(modernResult.resultType, 'complete');
  assert.deepEqual(
    (modernResult as typeof modernResult & { _meta: Record<string, unknown> })._meta[
      'io.modelcontextprotocol/serverInfo'
    ],
    { name: 'engineering-blueprint', version: '1.0.0' },
  );
  assert.deepEqual(JSON.parse(modernResult.content[0].text).clients, ['claude']);

  for (const method of ['resources/list', 'prompts/list']) {
    const listed = protocol.dispatchMcpRequest({
      jsonrpc: '2.0',
      id: method,
      method,
      params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' } },
    });
    assert.equal((listed?.result as { resultType: string }).resultType, 'complete');
  }

  const unsupported = protocol.dispatchMcpRequest({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/list',
    params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '1900-01-01' } },
  });
  assert.equal(unsupported?.error?.code, -32022);
  assert.deepEqual((unsupported?.error?.data as { supported: string[] }).supported, ['2026-07-28']);

  const legacy = protocol.dispatchMcpRequest({
    jsonrpc: '2.0',
    id: 4,
    method: 'initialize',
    params: { clientInfo: { name: 'Codex' } },
  });
  assert.equal((legacy?.result as { protocolVersion: string }).protocolVersion, '2025-06-18');
  assert.deepEqual(composeClientBundle(protocol, 5).clients, ['codex']);
});

test('invalid JSON-RPC requests receive errors while notifications stay silent', () => {
  const protocol = createMcpProtocol({ serverVersion: '1.0.0' });
  assert.equal(protocol.dispatchMcpRequest({ jsonrpc: '2.0', method: 'ping' }), null);
  assert.equal(protocol.dispatchMcpRequest({ jsonrpc: '2.0', id: 1 })?.error?.code, -32600);
  assert.equal(
    protocol.dispatchMcpRequest({ jsonrpc: '1.0', id: 2, method: 'ping' })?.error?.code,
    -32600,
  );
  assert.equal(protocol.dispatchMcpRequest([])?.error?.code, -32600);
  assert.equal(
    protocol.dispatchMcpRequest({ jsonrpc: '2.0', id: 3, method: 'ping', params: 4 })?.error?.code,
    -32602,
  );
  assert.deepEqual(
    protocol.dispatchMcpRequest({ jsonrpc: '2.0', id: 4, method: 'ping' })?.result,
    {},
  );
});

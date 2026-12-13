#!/usr/bin/env node
/** Stdio transport and composition root for the Engineering Blueprint MCP server. */
import fs from 'node:fs';
import path from 'node:path';
import { createMcpProtocol } from './protocol.js';
import type { McpMessage, McpResponse } from './protocol.js';
import { PACKAGE_ROOT } from '../package-root.js';

const MAX_BUFFER_SIZE = 4_000_000;
const packageMetadata = JSON.parse(
  fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'),
);
const protocol = createMcpProtocol({ serverVersion: packageMetadata.version });

let inputBuffer = '';
let inputBufferBytes = 0;
let discardingOversizedLine = false;

function writeResponse(response: McpResponse | null): void {
  if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
}

function parseAndDispatchRequest(line: string): void {
  if (!line.trim()) return;
  let message: McpMessage;
  try {
    message = JSON.parse(line);
  } catch {
    writeResponse({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    return;
  }
  writeResponse(protocol.dispatchMcpRequest(message));
}

process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  let start = 0;
  while (start < chunk.length) {
    const newlineIndex = chunk.indexOf('\n', start);
    const end = newlineIndex < 0 ? chunk.length : newlineIndex;
    if (!discardingOversizedLine) {
      const segment = chunk.slice(start, end);
      inputBufferBytes += Buffer.byteLength(segment, 'utf8');
      if (inputBufferBytes > MAX_BUFFER_SIZE) {
        inputBuffer = '';
        discardingOversizedLine = true;
        writeResponse({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32600, message: 'Request exceeds size limit' },
        });
      } else {
        inputBuffer += segment;
      }
    }
    if (newlineIndex < 0) break;
    if (!discardingOversizedLine) parseAndDispatchRequest(inputBuffer);
    inputBuffer = '';
    inputBufferBytes = 0;
    discardingOversizedLine = false;
    start = newlineIndex + 1;
  }
});

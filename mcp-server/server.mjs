#!/usr/bin/env node
/** Stdio transport and composition root for the Engineering Blueprint MCP server. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMcpProtocol } from './protocol.mjs';

const PACKAGE_ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const MAX_BUFFER_SIZE = 4_000_000;
const packageMetadata = JSON.parse(
  fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'),
);
const { dispatchMcpRequest } = createMcpProtocol({ serverVersion: packageMetadata.version });

let inputBuffer = '';

function writeResponse(response) {
  if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
}

function parseAndDispatchRequest(line) {
  if (!line.trim()) return;
  try {
    writeResponse(dispatchMcpRequest(JSON.parse(line)));
  } catch {
    // Ignore malformed input so a broken notification cannot terminate the stdio server.
  }
}

process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  inputBuffer += chunk;
  if (inputBuffer.length > MAX_BUFFER_SIZE) {
    inputBuffer = '';
    return;
  }

  let newlineIndex;
  while ((newlineIndex = inputBuffer.indexOf('\n')) >= 0) {
    const line = inputBuffer.slice(0, newlineIndex);
    inputBuffer = inputBuffer.slice(newlineIndex + 1);
    parseAndDispatchRequest(line);
  }
});

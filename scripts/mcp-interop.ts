import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { PACKAGE_ROOT as ROOT } from '../src/package-root.js';

const npmCliPath = process.env.npm_execpath;
if (!npmCliPath) throw new Error('Run this check with npm run mcp:interop.');

const inspectorPackage = '@modelcontextprotocol/inspector@2.19.0';

function inspect<T>(era: 'legacy' | 'modern', method: string, flags: string[] = []): T {
  const args = [
    npmCliPath as string,
    'exec',
    '--yes',
    '--package',
    inspectorPackage,
    '--',
    'mcp-inspector',
    '--cli',
    'node',
    'dist/src/mcp/server.js',
    ...(era === 'modern' ? ['--protocol-era', 'modern'] : []),
    '--method',
    method,
    '--quiet',
    ...flags,
  ];
  const result = spawnSync(process.execPath, args, {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 30000,
    maxBuffer: 4 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(`${era} ${method} failed: ${result.stderr || result.stdout}`);
  return JSON.parse(result.stdout) as T;
}

for (const era of ['legacy', 'modern'] as const) {
  const tools = inspect<{ tools: { name: string }[] }>(era, 'tools/list', ['--strict']);
  assert.ok(tools.tools.some(({ name }) => name === 'blueprint_plan_docs'));
  const call = inspect<{ structuredContent?: { files: { path: string }[] } }>(era, 'tools/call', [
    '--tool-name',
    'blueprint_plan_docs',
    '--tool-args-json',
    JSON.stringify({ action: 'init', topics: ['overview'] }),
  ]);
  assert.equal(call.structuredContent?.files?.[0]?.path, 'docs/product/PROJECT_OVERVIEW.md');

  const resources = inspect<{ resources: { uri: string }[] }>(era, 'resources/list');
  assert.ok(resources.resources.some(({ uri }) => uri === 'blueprint://rules/architecture'));
  const resource = inspect<{ contents: { text: string }[] }>(era, 'resources/read', [
    '--uri',
    'blueprint://rules/architecture',
  ]);
  assert.match(resource.contents[0].text, /# Architecture/);

  const prompts = inspect<{ prompts: { name: string }[] }>(era, 'prompts/list');
  assert.ok(prompts.prompts.some(({ name }) => name === 'engineering_review'));
  const prompt = inspect<{ messages: { content: { text: string } }[] }>(era, 'prompts/get', [
    '--prompt-name',
    'engineering_review',
  ]);
  assert.match(prompt.messages[0].content.text, /Review the project/);
  process.stdout.write(`${era}: tools, call, resources, and prompts passed with MCP Inspector.\n`);
}

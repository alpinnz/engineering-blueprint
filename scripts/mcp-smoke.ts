import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PACKAGE_ROOT as ROOT } from '../src/package-root.js';

interface SmokeResponse {
  id: string | number | null;
  result?: {
    isError?: boolean;
    content?: { text: string }[];
    structuredContent?: unknown;
    serverInfo?: { name: string; version: string };
    tools?: { name: string; outputSchema?: unknown }[];
    resources?: { uri: string }[];
    contents?: { text: string }[];
    prompts?: { name: string }[];
    messages?: { content: { text: string } }[];
  };
  error?: { code: number };
}

interface SmokeBundle {
  clients: string[];
  files: { path: string; content: string }[];
  manifest: { version: number; files: { path: string; sha256: string }[] };
}

const packageMetadata = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const npmCliPath = process.env.npm_execpath;

if (!npmCliPath) {
  throw new Error('Run this smoke test with `npm run mcp:smoke` so npm can be found reliably.');
}

function runNpm(args: string[]): void {
  const result = spawnSync(process.execPath, [npmCliPath as string, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(`npm ${args[0]} failed with exit code ${result.status}.`);
}

function sendMcpRequests(
  command: string,
  args: string[],
  cwd: string,
  requests: (Record<string, unknown> | string)[],
): Promise<SmokeResponse[]> {
  return new Promise<SmokeResponse[]>((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error('MCP server did not exit before the 10 second smoke-test timeout.'));
    }, 10_000);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(`MCP server exited with ${code}: ${stderr || '(no stderr)'}`));
        return;
      }
      try {
        resolve(
          stdout
            .split(/\r?\n/)
            .filter(Boolean)
            .map((line) => JSON.parse(line) as SmokeResponse),
        );
      } catch (error) {
        reject(
          new Error(
            `MCP server returned invalid JSON: ${error instanceof Error ? error.message : String(error)}\n${stdout}`,
          ),
        );
      }
    });

    child.stdin.end(
      requests
        .map((request) => (typeof request === 'string' ? request : JSON.stringify(request)))
        .join('\n') + '\n',
    );
  });
}

function assertClientBundle(response: SmokeResponse | undefined, client: 'codex' | 'claude'): void {
  assert.ok(response);
  assert.equal(response.error, undefined, `${client} bundle call returned a JSON-RPC error.`);
  assert.equal(response.result?.isError, undefined, `${client} bundle call failed.`);

  const bundle = JSON.parse(response.result?.content?.[0]?.text || '{}') as SmokeBundle;
  assert.deepEqual(bundle.clients, [client]);
  const files = new Map(bundle.files.map(({ path: filePath, content }) => [filePath, content]));

  if (client === 'codex') {
    const mcpConfig = files.get('.codex/config.toml');
    assert.ok(mcpConfig?.includes('engineering-blueprint@' + packageMetadata.version));
    const codexHooks = JSON.parse(files.get('.codex/hooks.json') || '{}');
    assert.ok(codexHooks.hooks.UserPromptSubmit);
  } else {
    const mcpConfig = JSON.parse(files.get('.mcp.json') || '{}');
    assert.deepEqual(mcpConfig.mcpServers['engineering-blueprint'].args, [
      '--yes',
      '--package',
      `engineering-blueprint@${packageMetadata.version}`,
      'engineering-blueprint-mcp',
    ]);
    const claudeSettings = JSON.parse(files.get('.claude/settings.json') || '{}');
    assert.ok(claudeSettings.hooks.UserPromptSubmit);
  }
}

const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'engineering-blueprint-mcp-'));

try {
  runNpm(['pack', '--ignore-scripts', '--pack-destination', temporaryDirectory]);
  const tarball = fs.readdirSync(temporaryDirectory).find((name) => name.endsWith('.tgz'));
  assert.ok(tarball, 'npm pack did not create a package tarball.');

  const installDirectory = path.join(temporaryDirectory, 'install');
  fs.mkdirSync(installDirectory);
  runNpm([
    'install',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--prefix',
    installDirectory,
    path.join(temporaryDirectory, tarball),
  ]);

  const installedPackage = path.join(installDirectory, 'node_modules', packageMetadata.name);
  const installedMetadata = JSON.parse(
    fs.readFileSync(path.join(installedPackage, 'package.json'), 'utf8'),
  );
  assert.equal(installedMetadata.bin['engineering-blueprint-mcp'], './dist/src/mcp/server.js');
  assert.equal(fs.existsSync(path.join(installedPackage, 'dist', 'test')), false);
  assert.equal(fs.existsSync(path.join(installedPackage, 'dist', 'scripts')), false);

  const responses = await sendMcpRequests(
    process.execPath,
    [
      npmCliPath,
      'exec',
      '--yes',
      '--silent',
      '--package',
      path.join(temporaryDirectory, tarball),
      '--',
      'engineering-blueprint-mcp',
    ],
    temporaryDirectory,
    [
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'Codex', version: 'smoke-test' },
        },
      },
      { jsonrpc: '2.0', id: 2, method: 'tools/list' },
      {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'blueprint_compose_bundle', arguments: { include: ['hooks'] } },
      },
      {
        jsonrpc: '2.0',
        id: 4,
        method: 'initialize',
        params: {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'Claude Code', version: 'smoke-test' },
        },
      },
      {
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: { name: 'blueprint_compose_bundle', arguments: { include: ['hooks'] } },
      },
      {
        jsonrpc: '2.0',
        id: 6,
        method: 'tools/call',
        params: {
          name: 'blueprint_plan_workflow',
          arguments: {
            task: 'Implement a React + TypeScript screen from this design',
            framework: 'React',
            language: 'TypeScript',
            changedPaths: ['src/pages/Home.tsx'],
          },
        },
      },
      {
        jsonrpc: '2.0',
        id: 7,
        method: 'tools/call',
        params: {
          name: 'blueprint_plan_workflow',
          arguments: {
            task: 'Fix the API handler',
            changedPaths: ['src/api/users.ts'],
          },
        },
      },
      { jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'blueprint_list_artifacts' } },
      {
        jsonrpc: '2.0',
        id: 9,
        method: 'tools/call',
        params: {
          name: 'blueprint_plan_workflow',
          arguments: { task: 'Investigate deadlock', hookEventName: 'UserPromptSubmit' },
        },
      },
      '{bad json',
      { jsonrpc: '2.0', id: 10, method: 'ping' },
      { jsonrpc: '2.0', id: 11, method: 'resources/list' },
      {
        jsonrpc: '2.0',
        id: 12,
        method: 'resources/read',
        params: { uri: 'blueprint://artifacts/instructions/project-memory' },
      },
      { jsonrpc: '2.0', id: 13, method: 'prompts/list' },
      {
        jsonrpc: '2.0',
        id: 14,
        method: 'prompts/get',
        params: {
          name: 'engineering_review',
          arguments: { scope: 'src/workflow/plan-workflow.ts' },
        },
      },
      {
        jsonrpc: '2.0',
        id: 15,
        method: 'tools/call',
        params: {
          name: 'blueprint_compose_bundle',
          arguments: { clients: ['portable'], include: ['instructions'] },
        },
      },
      {
        jsonrpc: '2.0',
        id: 16,
        method: 'tools/call',
        params: {
          name: 'blueprint_plan_workflow',
          arguments: {
            task: 'Refactor MCP tool handling while preserving JSON-RPC behavior',
            changedPaths: ['src/mcp/tools.ts'],
            language: 'typescript',
          },
        },
      },
      {
        jsonrpc: '2.0',
        id: 17,
        method: 'tools/call',
        params: {
          name: 'blueprint_plan_workflow',
          arguments: {
            task: 'Fix a path traversal vulnerability in MCP resource URIs and add a regression test',
            changedPaths: ['src/mcp/resources.ts'],
            language: 'typescript',
          },
        },
      },
      {
        jsonrpc: '2.0',
        id: 18,
        method: 'tools/call',
        params: {
          name: 'blueprint_plan_workflow',
          arguments: { task: 'Hello', hookEventName: 'UserPromptSubmit' },
        },
      },
      {
        jsonrpc: '2.0',
        id: 19,
        method: 'prompts/get',
        params: { name: 'compose_engineering_package', arguments: { client: 'codex' } },
      },
      {
        jsonrpc: '2.0',
        id: 20,
        method: 'tools/call',
        params: {
          name: 'blueprint_get_artifact',
          arguments: { id: 'api-contracts', kind: 'skill' },
        },
      },
      {
        jsonrpc: '2.0',
        id: 21,
        method: 'tools/call',
        params: {
          name: 'blueprint_plan_docs',
          arguments: {
            action: 'init',
            topics: ['overview', 'api'],
            documents: [{ path: 'docs/product/PROJECT_OVERVIEW.md' }],
            changedPaths: ['src/api/routes.ts'],
          },
        },
      },
      {
        jsonrpc: '2.0',
        id: 22,
        method: 'tools/call',
        params: {
          name: 'blueprint_plan_bundle_upgrade',
          arguments: {
            clients: ['portable'],
            include: ['instructions'],
            existingFiles: [],
            inventoryComplete: true,
          },
        },
      },
      {
        jsonrpc: '2.0',
        id: 23,
        method: 'server/discover',
        params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' } },
      },
      {
        jsonrpc: '2.0',
        id: 24,
        method: 'tools/list',
        params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' } },
      },
      {
        jsonrpc: '2.0',
        id: 25,
        method: 'tools/list',
        params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '1900-01-01' } },
      },
      {
        jsonrpc: '2.0',
        id: 26,
        method: 'tools/call',
        params: {
          name: 'blueprint_compose_bundle',
          arguments: { include: ['instructions'], detail: 'summary' },
        },
      },
      {
        jsonrpc: '2.0',
        id: 27,
        method: 'tools/call',
        params: {
          name: 'blueprint_compose_bundle',
          arguments: { include: ['instructions'], paths: ['AGENTS.md'] },
        },
      },
      {
        jsonrpc: '2.0',
        id: 28,
        method: 'tools/call',
        params: { name: 'blueprint_plan_docs', arguments: { action: 'invalid' } },
      },
      JSON.stringify({ jsonrpc: '2.0', id: 29, method: 'ping', padding: 'x'.repeat(4_000_100) }),
      { jsonrpc: '2.0', id: 30, method: 'ping' },
      { jsonrpc: '2.0', id: 31 },
    ],
  );

  const responseById = new Map(responses.map((response) => [response.id, response]));
  const initialize = responseById.get(1);
  assert.ok(initialize?.result?.serverInfo);
  assert.equal(initialize?.result?.serverInfo?.name, 'engineering-blueprint');
  assert.equal(initialize.result.serverInfo.version, packageMetadata.version);
  const toolNames = responseById.get(2)?.result?.tools?.map(({ name }) => name);
  assert.ok(toolNames?.includes('blueprint_compose_bundle'));
  assert.ok(toolNames?.includes('blueprint_plan_docs'));
  assert.ok(toolNames?.includes('blueprint_plan_bundle_upgrade'));
  assert.ok(
    responseById.get(2)?.result?.tools?.find(({ name }) => name === 'blueprint_plan_docs')
      ?.outputSchema,
  );
  assertClientBundle(responseById.get(3), 'codex');
  assert.equal(responseById.get(4)?.result?.serverInfo?.name, 'engineering-blueprint');
  assertClientBundle(responseById.get(5), 'claude');

  const uiPlan = JSON.parse(responseById.get(6)?.result?.content?.[0]?.text || '{}');
  assert.equal(uiPlan.mode, 'implement');
  assert.ok(uiPlan.domains.includes('frontend'));
  assert.ok(uiPlan.skills.includes('testing-strategy'));
  const apiPlan = JSON.parse(responseById.get(7)?.result?.content?.[0]?.text || '{}');
  assert.ok(apiPlan.domains.includes('api'));
  assert.ok(!apiPlan.domains.includes('frontend'));
  const artifacts = JSON.parse(responseById.get(8)?.result?.content?.[0]?.text || '[]') as {
    id: string;
  }[];
  assert.ok(artifacts.some(({ id }) => id === 'instructions'));
  const hookOutput = JSON.parse(responseById.get(9)?.result?.content?.[0]?.text || '{}');
  assert.match(hookOutput.hookSpecificOutput.additionalContext, /task mode: debug/);
  assert.ok(responses.some((response) => response.id === null && response.error?.code === -32700));
  assert.ok(responses.some((response) => response.id === null && response.error?.code === -32600));
  assert.deepEqual(responseById.get(10)?.result, {});
  assert.ok(
    responseById
      .get(11)
      ?.result?.resources?.some(
        ({ uri }) => uri === 'blueprint://artifacts/instructions/project-memory',
      ),
  );
  assert.match(responseById.get(12)?.result?.contents?.[0]?.text || '', /## Decisions/);
  assert.ok(
    responseById.get(13)?.result?.prompts?.some(({ name }) => name === 'engineering_review'),
  );
  assert.match(
    responseById.get(14)?.result?.messages?.[0]?.content?.text || '',
    /Review src\/workflow\/plan-workflow\.ts/,
  );
  const instructionBundle = JSON.parse(
    responseById.get(15)?.result?.content?.[0]?.text || '{}',
  ) as SmokeBundle;
  assert.ok(instructionBundle.files.some(({ path }) => path === 'docs/ENGINEERING_MEMORY.md'));
  assert.equal(instructionBundle.manifest.files.length, instructionBundle.files.length);
  const mcpPlan = JSON.parse(responseById.get(16)?.result?.content?.[0]?.text || '{}');
  assert.ok(mcpPlan.domains.includes('backend'));
  assert.ok(!mcpPlan.domains.includes('frontend'));
  assert.ok(!mcpPlan.skills.includes('rest-api-design'));
  const securityPlan = JSON.parse(responseById.get(17)?.result?.content?.[0]?.text || '{}');
  assert.ok(securityPlan.domains.includes('security'));
  assert.ok(securityPlan.domains.includes('backend'));
  const greetingHook = JSON.parse(responseById.get(18)?.result?.content?.[0]?.text || '{}');
  assert.equal(greetingHook.hookSpecificOutput.additionalContext, '');
  const compositionPrompt = responseById.get(19)?.result?.messages?.[0]?.content?.text || '';
  assert.match(compositionPrompt, /Use blueprint_plan_workflow first/);
  assert.match(compositionPrompt, /clients=codex/);
  assert.match(responseById.get(20)?.result?.content?.[0]?.text || '', /name: api-contracts/);
  const documentationPlan = JSON.parse(responseById.get(21)?.result?.content?.[0]?.text || '{}');
  assert.deepEqual(
    documentationPlan.files.map(({ operation }: { operation: string }) => operation),
    ['preserve', 'propose-create'],
  );
  assert.deepEqual(
    documentationPlan.impactedDocuments.map(({ topic }: { topic: string }) => topic),
    ['api'],
  );
  assert.deepEqual(responseById.get(21)?.result?.structuredContent, documentationPlan);
  const upgradePlan = JSON.parse(responseById.get(22)?.result?.content?.[0]?.text || '{}');
  assert.ok(
    upgradePlan.files.every(
      ({ operation }: { operation: string }) => operation === 'propose-create',
    ),
  );
  assert.deepEqual(responseById.get(22)?.result?.structuredContent, upgradePlan);
  const discover = responseById.get(23)?.result as {
    resultType: string;
    supportedVersions: string[];
  };
  assert.equal(discover.resultType, 'complete');
  assert.deepEqual(discover.supportedVersions, ['2026-07-28']);
  assert.equal((responseById.get(24)?.result as { resultType: string }).resultType, 'complete');
  assert.equal(responseById.get(25)?.error?.code, -32022);
  const summaryBundle = JSON.parse(
    responseById.get(26)?.result?.content?.[0]?.text || '{}',
  ) as SmokeBundle;
  assert.equal('content' in summaryBundle.files[0], false);
  const selectedBundle = JSON.parse(
    responseById.get(27)?.result?.content?.[0]?.text || '{}',
  ) as SmokeBundle;
  assert.deepEqual(
    selectedBundle.files.map(({ path }) => path),
    ['AGENTS.md'],
  );
  assert.equal(responseById.get(28)?.result?.isError, true);
  assert.match(responseById.get(28)?.result?.content?.[0]?.text || '', /invalid option/);
  assert.equal(responseById.has(29), false);
  assert.deepEqual(responseById.get(30)?.result, {});
  assert.equal(responseById.get(31)?.error?.code, -32600);

  process.stdout.write(
    'Packaged MCP tools, resources, prompts, memory bundle, input errors, and Codex/Claude setup smoke checks passed.\n',
  );
} finally {
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
}

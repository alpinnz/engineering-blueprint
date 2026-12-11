#!/usr/bin/env node
/** Read-only MCP stdio server for the Engineering Blueprint artifact catalog. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getProfiles } from '../cross-client/profiles.mjs';
import {
  composeBundle,
  getArtifact,
  getHookGuidance,
  listArtifacts,
} from '../cross-client/artifacts.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const RULES = path.join(ROOT, '.codex', 'rules');
const PROTOCOL_VERSION = '2025-06-18';
const TARGET = process.env.BLUEPRINT_TARGET
  ? path.resolve(process.env.BLUEPRINT_TARGET)
  : process.cwd();
const specs = [
  {
    name: 'blueprint_list_profiles',
    description: 'List available framework profiles.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'blueprint_list_rules',
    description: 'List Codex engineering rule documents.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'blueprint_get_rule',
    description: 'Read a Codex engineering rule by its filename.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
      additionalProperties: false,
    },
  },
  {
    name: 'blueprint_get_framework_guide',
    description: 'Read a framework guide.',
    inputSchema: {
      type: 'object',
      properties: { framework: { type: 'string' } },
      required: ['framework'],
      additionalProperties: false,
    },
  },
  {
    name: 'blueprint_list_artifacts',
    description:
      'List reusable engineering instructions, rules, skills, agents, framework guides, and hook recipes.',
    inputSchema: {
      type: 'object',
      properties: {
        kind: {
          type: 'string',
          enum: ['instructions', 'agent', 'skill', 'rule', 'framework', 'hook'],
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'blueprint_get_artifact',
    description: 'Read one artifact and specialize it for a framework and language.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        kind: {
          type: 'string',
          enum: ['agent', 'skill', 'rule', 'framework', 'instructions', 'hook'],
        },
        framework: { type: 'string' },
        language: { type: 'string' },
      },
      required: ['id'],
      additionalProperties: false,
    },
  },
  {
    name: 'blueprint_compose_bundle',
    description:
      'Compose a read-only file bundle for selected clients, framework, language, categories, agents, skills, and rules.',
    inputSchema: {
      type: 'object',
      properties: {
        framework: { type: 'string' },
        language: { type: 'string' },
        clients: { type: 'array', items: { type: 'string', enum: ['codex', 'claude'] } },
        include: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['instructions', 'agents', 'skills', 'rules', 'framework', 'hooks'],
          },
        },
        agents: {
          type: 'array',
          items: { type: 'string', enum: ['architect', 'reviewer', 'security'] },
        },
        skills: {
          type: 'array',
          items: {
            type: 'string',
            enum: [
              'architecture-review',
              'code-review',
              'security-review',
              'testing-strategy',
              'code-style',
            ],
          },
        },
        rules: { type: 'array', items: { type: 'string' } },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'blueprint_hook_guidance',
    description:
      'Return concise project-specific engineering guidance for the optional post-edit hook. Does not inspect or modify files.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
];

function ruleNames() {
  return fs
    .readdirSync(RULES)
    .filter((name) => /^[a-z0-9-]+\.md$/.test(name))
    .map((name) => name.slice(0, -3))
    .sort();
}

function safeName(name, allowed) {
  if (typeof name !== 'string' || !allowed.includes(name))
    throw new Error(`Unknown identifier: ${String(name)}`);
  return name;
}

function result(value) {
  return {
    content: [
      { type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) },
    ],
  };
}

function hookGuidance() {
  const framework = process.env.BLUEPRINT_FRAMEWORK || 'generic';
  const language =
    process.env.BLUEPRINT_LANGUAGE ||
    (fs.existsSync(path.join(TARGET, 'tsconfig.json')) ? 'typescript' : '');
  return JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext: getHookGuidance({ framework, language }),
    },
  });
}

function execute(name, args = {}) {
  switch (name) {
    case 'blueprint_list_profiles':
      return result(Object.keys(getProfiles()));
    case 'blueprint_list_rules':
      return result(ruleNames());
    case 'blueprint_get_rule': {
      const rule = safeName(args.name, ruleNames());
      return result(fs.readFileSync(path.join(RULES, `${rule}.md`), 'utf8'));
    }
    case 'blueprint_get_framework_guide': {
      const framework = safeName(args.framework, Object.keys(getProfiles()));
      return result(
        fs.readFileSync(path.join(ROOT, 'profiles', framework, 'FRAMEWORK_GUIDE.md'), 'utf8'),
      );
    }
    case 'blueprint_list_artifacts':
      return result(listArtifacts({ kind: args.kind }));
    case 'blueprint_get_artifact':
      return result(
        getArtifact({
          id: args.id,
          kind: args.kind,
          framework: args.framework || 'generic',
          language: args.language || '',
        }),
      );
    case 'blueprint_compose_bundle':
      return result(
        composeBundle({
          framework: args.framework || 'generic',
          language: args.language || '',
          clients: args.clients || ['codex', 'claude'],
          include: args.include || ['instructions', 'agents', 'skills', 'rules', 'framework'],
          agents: args.agents,
          skills: args.skills,
          rules: args.rules,
          target: TARGET,
        }),
      );
    case 'blueprint_hook_guidance':
      return result(hookGuidance());
    default:
      throw new Error(`Unknown tool: ${String(name)}`);
  }
}

const send = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);

function resourceList() {
  return [
    ...ruleNames().map((name) => ({
      uri: `blueprint://rules/${name}`,
      name: `Rule: ${name}`,
      mimeType: 'text/markdown',
    })),
    ...listArtifacts().map((artifact) => ({
      uri: `blueprint://artifacts/${artifact.kind}/${artifact.id}`,
      name: `${artifact.kind}: ${artifact.id}`,
      description: artifact.title,
      mimeType: 'text/markdown',
    })),
  ];
}

function readResource(uri) {
  if (typeof uri !== 'string') throw new Error('Resource URI is required');
  if (uri.startsWith('blueprint://rules/')) {
    const name = safeName(uri.slice('blueprint://rules/'.length), ruleNames());
    return fs.readFileSync(path.join(RULES, `${name}.md`), 'utf8');
  }
  if (uri.startsWith('blueprint://artifacts/')) {
    const [kind, id, ...extra] = uri.slice('blueprint://artifacts/'.length).split('/');
    if (extra.length) throw new Error('Invalid artifact resource URI');
    const artifact = listArtifacts({ kind }).find((item) => item.id === id);
    if (!artifact) throw new Error('Unknown artifact resource');
    const framework =
      artifact.kind === 'framework' ? id : process.env.BLUEPRINT_FRAMEWORK || 'generic';
    return getArtifact({ id, kind, framework, language: process.env.BLUEPRINT_LANGUAGE || '' });
  }
  throw new Error('Unknown resource URI');
}

function handle(message) {
  if (!message || typeof message !== 'object' || !message.method || message.id === undefined)
    return;
  const base = { jsonrpc: '2.0', id: message.id };
  try {
    let value;
    switch (message.method) {
      case 'initialize':
        value = {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: {
            tools: { listChanged: false },
            resources: { listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: {
            name: 'engineering-blueprint',
            version: JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version,
          },
        };
        break;
      case 'ping':
        value = {};
        break;
      case 'tools/list':
        value = { tools: specs };
        break;
      case 'tools/call':
        value = execute(message.params?.name, message.params?.arguments);
        break;
      case 'resources/list':
        value = { resources: resourceList() };
        break;
      case 'resources/read':
        value = {
          contents: [
            {
              uri: message.params?.uri,
              mimeType: 'text/markdown',
              text: readResource(message.params?.uri),
            },
          ],
        };
        break;
      case 'prompts/list':
        value = {
          prompts: [
            {
              name: 'engineering_review',
              description: 'Review code using Engineering Blueprint rules.',
              arguments: [
                { name: 'scope', description: 'Files or feature to review', required: true },
              ],
            },
            {
              name: 'compose_engineering_package',
              description:
                'Select and compose framework-specific agents, skills, rules, and hooks.',
              arguments: [
                {
                  name: 'framework',
                  description: 'Framework profile, such as react',
                  required: true,
                },
                { name: 'language', description: 'Language, such as typescript', required: false },
                { name: 'client', description: 'Codex, Claude, or both', required: false },
                {
                  name: 'agents',
                  description: 'Agent IDs to include, such as reviewer',
                  required: false,
                },
                {
                  name: 'skills',
                  description: 'Skill IDs to include, such as testing-strategy',
                  required: false,
                },
              ],
            },
          ],
        };
        break;
      case 'prompts/get': {
        if (message.params?.name === 'engineering_review') {
          value = {
            description: 'Engineering code review workflow',
            messages: [
              {
                role: 'user',
                content: {
                  type: 'text',
                  text: `Review ${String(message.params?.arguments?.scope ?? 'the project')} using blueprint://rules/code-review and blueprint://rules/security. Report actionable findings with severity and file references.`,
                },
              },
            ],
          };
        } else if (message.params?.name === 'compose_engineering_package') {
          const args = message.params?.arguments || {};
          value = {
            description: 'Read-only agent-toolkit composition workflow',
            messages: [
              {
                role: 'user',
                content: {
                  type: 'text',
                  text: `Compose a read-only agent toolkit bundle for framework=${String(args.framework || 'generic')}, language=${String(args.language || '')}, clients=${String(args.client || 'codex,claude')}, agents=${String(args.agents || 'all')}, skills=${String(args.skills || 'all')}. Discover IDs with blueprint_list_artifacts, then call blueprint_compose_bundle using its agents and skills arrays. Include shared instructions, rules, and framework guidance. Include hooks only if the user requests them, and explain that hooks add guidance without running checks.`,
                },
              },
            ],
          };
        } else throw new Error('Unknown prompt');
        break;
      }
      default:
        send({ ...base, error: { code: -32601, message: `Method not found: ${message.method}` } });
        return;
    }
    send({ ...base, result: value });
  } catch (error) {
    if (message.method === 'tools/call')
      send({
        ...base,
        result: { isError: true, content: [{ type: 'text', text: error.message }] },
      });
    else send({ ...base, error: { code: -32602, message: error.message } });
  }
}

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  if (buffer.length > 4_000_000) {
    buffer = '';
    return;
  }
  let newline;
  while ((newline = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, newline).trim();
    buffer = buffer.slice(newline + 1);
    if (!line) continue;
    try {
      handle(JSON.parse(line));
    } catch {
      /* Ignore malformed notifications. */
    }
  }
});

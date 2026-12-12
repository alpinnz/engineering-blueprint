import {
  getArtifact,
  listArtifactIds,
  listArtifacts,
  requireArtifactId,
} from '../catalog/artifact-catalog.js';
import { composeBundle } from '../bundle/compose-bundle.js';
import { getPromptHookContext } from '../workflow/prompt-context.js';
import { recommendWorkflow } from '../workflow/plan-workflow.js';
import type { ClientName } from '../bundle/client-adapters.js';
import type { WorkflowInput } from '../workflow/plan-workflow.js';

export interface ToolArgs extends WorkflowInput {
  name?: string;
  id?: string;
  kind?: string;
  clients?: ClientName[];
  include?: string[];
  agents?: string[];
  skills?: string[];
  rules?: string[];
  scope?: string;
  client?: string;
}

export const TOOL_DEFINITIONS = [
  {
    name: 'blueprint_plan_workflow',
    description:
      'Automatically select a senior-engineer workflow, specialist perspectives, skills, and rules for a development task. Pass the user request and any repository context already discovered by the host.',
    inputSchema: {
      type: 'object',
      properties: {
        task: { type: 'string', minLength: 1, maxLength: 12000 },
        changedPaths: { type: 'array', items: { type: 'string' }, maxItems: 100 },
        repositoryProvider: { type: 'string', maxLength: 120 },
        framework: { type: 'string', maxLength: 120 },
        language: { type: 'string', maxLength: 120 },
        hookEventName: { type: 'string', enum: ['UserPromptSubmit'] },
      },
      required: ['task'],
      additionalProperties: false,
    },
  },
  {
    name: 'blueprint_list_profiles',
    description: 'List available framework profiles.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'blueprint_list_rules',
    description: 'List reusable engineering rule documents.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'blueprint_get_rule',
    description: 'Read an engineering rule by its filename.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
      additionalProperties: false,
    },
  },
  {
    name: 'blueprint_get_framework_guide',
    description:
      'Read a curated framework guide or create an evidence-first guide for a custom framework name.',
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
        clients: {
          type: 'array',
          items: { type: 'string', enum: ['portable', 'codex', 'claude'] },
          description:
            'portable emits AGENTS.md, portable skill paths, and role cards; codex and claude add native files.',
        },
        include: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['instructions', 'agents', 'skills', 'rules', 'framework', 'hooks'],
          },
        },
        agents: { type: 'array', items: { type: 'string' } },
        skills: { type: 'array', items: { type: 'string' } },
        rules: { type: 'array', items: { type: 'string' } },
      },
      additionalProperties: false,
    },
  },
];

function createToolResult(value: unknown) {
  return {
    content: [
      { type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) },
    ],
  };
}

export function callTool(
  name: string | undefined,
  inputArgs: unknown,
  consumingClient: ClientName,
) {
  if (
    inputArgs !== undefined &&
    (!inputArgs || typeof inputArgs !== 'object' || Array.isArray(inputArgs))
  )
    throw new Error('Tool arguments must be an object.');
  const args = (inputArgs || {}) as ToolArgs;
  switch (name) {
    case 'blueprint_list_profiles':
      return createToolResult(listArtifactIds('framework'));
    case 'blueprint_list_rules':
      return createToolResult(listArtifactIds('rule'));
    case 'blueprint_get_rule': {
      const rule = requireArtifactId(args.name, 'rule');
      return createToolResult(getArtifact({ id: rule, kind: 'rule' }));
    }
    case 'blueprint_get_framework_guide': {
      if (typeof args.framework !== 'string') throw new Error('Framework name is required.');
      return createToolResult(getArtifact({ id: args.framework, kind: 'framework' }));
    }
    case 'blueprint_list_artifacts':
      return createToolResult(listArtifacts({ kind: args.kind }));
    case 'blueprint_plan_workflow':
      return createToolResult(
        args.hookEventName === 'UserPromptSubmit'
          ? getPromptHookContext(args)
          : recommendWorkflow(args),
      );
    case 'blueprint_get_artifact':
      if (typeof args.id !== 'string') throw new Error('Artifact ID is required.');
      return createToolResult(
        getArtifact({
          id: args.id,
          kind: args.kind,
          framework: args.framework || 'generic',
          language: args.language || '',
        }),
      );
    case 'blueprint_compose_bundle':
      return createToolResult(
        composeBundle({
          framework: args.framework || 'generic',
          language: args.language || '',
          clients: args.clients || [consumingClient],
          include: args.include || [
            'instructions',
            'agents',
            'skills',
            'rules',
            'framework',
            'hooks',
          ],
          agents: args.agents,
          skills: args.skills,
          rules: args.rules,
        }),
      );
    default:
      throw new Error(`Unknown tool: ${String(name)}`);
  }
}

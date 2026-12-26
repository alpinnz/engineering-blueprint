import {
  getArtifact,
  listArtifactIds,
  listArtifacts,
  requireArtifactId,
} from '../catalog/artifact-catalog.js';
import { composeBundle, summarizeBundle } from '../bundle/compose-bundle.js';
import type { BundleManifest } from '../bundle/compose-bundle.js';
import { planBundleUpgrade } from '../bundle/plan-bundle-upgrade.js';
import { planRepoBaseline } from '../bundle/plan-repo-baseline.js';
import type { RepoBaselineInput, WorkspaceBaselineInput } from '../bundle/plan-repo-baseline.js';
import type { ExistingBundleFile } from '../bundle/plan-bundle-upgrade.js';
import { getPromptHookContext } from '../workflow/prompt-context.js';
import { recommendWorkflow } from '../workflow/plan-workflow.js';
import type { ClientName } from '../bundle/client-adapters.js';
import type { WorkflowInput } from '../workflow/plan-workflow.js';
import { assertSupportedSchema, validateSchema } from './schema-validation.js';
import type { ToolSchema } from './schema-validation.js';
import { planDocumentation } from '../docs/plan-documentation.js';
import type {
  DocumentationAction,
  DocumentationTopic,
  ExistingDocument,
  DocumentationEvidence,
} from '../docs/plan-documentation.js';
import { planProjectArchitecture } from '../architecture/plan-project-architecture.js';
import type { ProjectArchitectureOptions } from '../architecture/plan-project-architecture.js';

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
  action?: DocumentationAction;
  topics?: DocumentationTopic[];
  documents?: ExistingDocument[];
  evidence?: DocumentationEvidence[];
  existingFiles?: ExistingBundleFile[];
  inventoryComplete?: boolean;
  baseline?: BundleManifest;
  detail?: 'full' | 'summary';
  paths?: string[];
  repositories?: RepoBaselineInput[];
  workspace?: WorkspaceBaselineInput;
  architecture?: ProjectArchitectureOptions;
}

export const TOOL_DEFINITIONS = [
  {
    name: 'blueprint_plan_repo_baseline',
    description:
      'Plan a reviewable workspace, repository, and module baseline using host-supplied inventories. Never reads or writes repositories.',
    inputSchema: {
      type: 'object',
      properties: {
        workspace: {
          type: 'object',
          properties: {
            id: { type: 'string', maxLength: 80 },
            existingFiles: {
              type: 'array',
              maxItems: 500,
              items: {
                type: 'object',
                properties: {
                  path: { type: 'string' },
                  content: { type: 'string', maxLength: 250000 },
                },
                required: ['path'],
                additionalProperties: false,
              },
            },
            inventoryComplete: { type: 'boolean' },
            baseline: {
              type: 'object',
              properties: {
                version: { type: 'integer', const: 1 },
                files: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: { path: { type: 'string' }, sha256: { type: 'string' } },
                    required: ['path', 'sha256'],
                    additionalProperties: false,
                  },
                },
              },
              required: ['version', 'files'],
              additionalProperties: false,
            },
          },
          required: ['id', 'existingFiles'],
          additionalProperties: false,
        },
        repositories: {
          type: 'array',
          maxItems: 20,
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', minLength: 1, maxLength: 80 },
              description: { type: 'string', maxLength: 300 },
              framework: { type: 'string', maxLength: 120 },
              language: { type: 'string', maxLength: 120 },
              rules: { type: 'array', items: { type: 'string' } },
              modules: {
                type: 'array',
                maxItems: 50,
                items: {
                  type: 'object',
                  properties: {
                    path: { type: 'string', maxLength: 240 },
                    description: { type: 'string', maxLength: 300 },
                    specs: {
                      type: 'array',
                      items: { type: 'string', maxLength: 240 },
                      maxItems: 30,
                    },
                    externalSpecs: {
                      type: 'array',
                      maxItems: 30,
                      items: {
                        type: 'object',
                        properties: {
                          repositoryId: { type: 'string', maxLength: 80 },
                          path: { type: 'string', maxLength: 240 },
                        },
                        required: ['repositoryId', 'path'],
                        additionalProperties: false,
                      },
                    },
                  },
                  required: ['path', 'description', 'specs'],
                  additionalProperties: false,
                },
              },
              documentPaths: {
                type: 'array',
                items: { type: 'string', maxLength: 240 },
                maxItems: 200,
              },
              directoryPaths: {
                type: 'array',
                items: { type: 'string', maxLength: 240 },
                maxItems: 200,
              },
              documentContents: {
                type: 'array',
                maxItems: 200,
                items: {
                  type: 'object',
                  properties: {
                    path: { type: 'string', maxLength: 240 },
                    content: { type: 'string', maxLength: 100000 },
                  },
                  required: ['path', 'content'],
                  additionalProperties: false,
                },
              },
              existingFiles: {
                type: 'array',
                maxItems: 500,
                items: {
                  type: 'object',
                  properties: {
                    path: { type: 'string' },
                    content: { type: 'string', maxLength: 250000 },
                  },
                  required: ['path'],
                  additionalProperties: false,
                },
              },
              inventoryComplete: { type: 'boolean' },
              baseline: {
                type: 'object',
                properties: {
                  version: { type: 'integer', const: 1 },
                  files: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: { path: { type: 'string' }, sha256: { type: 'string' } },
                      required: ['path', 'sha256'],
                      additionalProperties: false,
                    },
                  },
                },
                required: ['version', 'files'],
                additionalProperties: false,
              },
            },
            required: ['id', 'modules', 'documentPaths', 'existingFiles'],
            additionalProperties: false,
          },
        },
        clients: {
          type: 'array',
          items: { type: 'string', enum: ['portable', 'codex', 'claude'] },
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
        detail: { type: 'string', enum: ['full', 'summary'] },
      },
      required: ['repositories'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: { repositories: { type: 'array' }, guidance: { type: 'string' } },
      required: ['repositories', 'guidance'],
    },
  },
  {
    name: 'blueprint_plan_docs',
    description:
      'Plan documentation initialization, review, or audit from host-supplied inventory and content. Returns proposals only; never reads or writes a consuming repository.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['init', 'update', 'audit'] },
        topics: {
          type: 'array',
          items: {
            type: 'string',
            enum: [
              'overview',
              'architecture',
              'quality',
              'api',
              'database',
              'deployment',
              'prd',
              'nfr',
              'adr',
              'runbook',
            ],
          },
          maxItems: 10,
        },
        changedPaths: { type: 'array', items: { type: 'string' }, maxItems: 100 },
        documents: {
          type: 'array',
          maxItems: 100,
          items: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              content: { type: 'string', maxLength: 100000 },
            },
            required: ['path'],
            additionalProperties: false,
          },
        },
        evidence: {
          type: 'array',
          maxItems: 100,
          items: {
            type: 'object',
            properties: {
              documentPath: { type: 'string' },
              requirement: { type: 'string' },
              source: { type: 'string' },
            },
            required: ['documentPath', 'requirement', 'source'],
            additionalProperties: false,
          },
        },
      },
      required: ['action'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string' },
        files: { type: 'array' },
        impactedDocuments: { type: 'array' },
        guidance: { type: 'string' },
      },
      required: ['action', 'files', 'impactedDocuments', 'guidance'],
    },
  },
  {
    name: 'blueprint_plan_project_architecture',
    description:
      'Plan adaptive technical architecture from host-supplied stack and repository evidence across development, verification, deployment, operations, and publishing. Returns relevant questions, recommendations, and complete ADR drafts under docs/adr/. Never reads or writes repositories.',
    inputSchema: {
      type: 'object',
      properties: {
        architecture: {
          type: 'object',
          properties: {
            projectName: { type: 'string', minLength: 1, maxLength: 120 },
            repositories: {
              type: 'array',
              maxItems: 20,
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string', minLength: 1, maxLength: 80 },
                  kind: {
                    type: 'string',
                    enum: [
                      'service',
                      'web-app',
                      'mobile-app',
                      'library',
                      'tool',
                      'monorepo',
                      'unknown',
                    ],
                  },
                  stack: { type: 'array', maxItems: 20, items: { type: 'string', maxLength: 120 } },
                  capabilities: {
                    type: 'array',
                    maxItems: 10,
                    items: {
                      type: 'string',
                      enum: [
                        'api',
                        'browser-ui',
                        'mobile-ui',
                        'persistent-data',
                        'background-jobs',
                        'deployable-service',
                        'publishable-package',
                        'external-integration',
                        'authentication',
                        'realtime',
                      ],
                    },
                  },
                  evidence: {
                    type: 'array',
                    maxItems: 200,
                    items: {
                      type: 'object',
                      properties: {
                        aspect: {
                          type: 'string',
                          enum: [
                            'scope',
                            'runtime',
                            'architecture',
                            'api',
                            'data',
                            'interface',
                            'security',
                            'configuration',
                            'testing',
                            'performance',
                            'deployment',
                            'observability',
                            'release',
                            'publishing',
                          ],
                        },
                        path: { type: 'string', maxLength: 240 },
                        status: { type: 'string', enum: ['confirmed', 'draft', 'unknown'] },
                        summary: { type: 'string', maxLength: 1200 },
                      },
                      required: ['aspect', 'path', 'status', 'summary'],
                      additionalProperties: false,
                    },
                  },
                  adrPaths: {
                    type: 'array',
                    maxItems: 500,
                    items: { type: 'string', maxLength: 240 },
                  },
                  adrInventoryComplete: { type: 'boolean' },
                  decisionDirectories: {
                    type: 'array',
                    maxItems: 20,
                    items: { type: 'string', maxLength: 240 },
                  },
                },
                required: [
                  'id',
                  'kind',
                  'stack',
                  'capabilities',
                  'evidence',
                  'adrPaths',
                  'adrInventoryComplete',
                ],
                additionalProperties: false,
              },
            },
            decisions: {
              type: 'array',
              maxItems: 100,
              items: {
                type: 'object',
                properties: {
                  repositoryId: { type: 'string', maxLength: 80 },
                  aspect: {
                    type: 'string',
                    enum: [
                      'scope',
                      'runtime',
                      'architecture',
                      'api',
                      'data',
                      'interface',
                      'security',
                      'configuration',
                      'testing',
                      'performance',
                      'deployment',
                      'observability',
                      'release',
                      'publishing',
                    ],
                  },
                  slug: { type: 'string', minLength: 1, maxLength: 96 },
                  title: { type: 'string', minLength: 1, maxLength: 160 },
                  status: { type: 'string', enum: ['proposed', 'accepted'] },
                  date: { type: 'string', maxLength: 10 },
                  owner: { type: 'string', maxLength: 120 },
                  approvalEvidence: { type: 'string', maxLength: 500 },
                  context: { type: 'string', minLength: 1, maxLength: 4000 },
                  drivers: {
                    type: 'array',
                    maxItems: 12,
                    items: { type: 'string', maxLength: 500 },
                  },
                  options: {
                    type: 'array',
                    maxItems: 8,
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string', maxLength: 160 },
                        tradeoffs: { type: 'string', maxLength: 1000 },
                      },
                      required: ['name', 'tradeoffs'],
                      additionalProperties: false,
                    },
                  },
                  decision: { type: 'string', minLength: 1, maxLength: 3000 },
                  consequences: {
                    type: 'array',
                    maxItems: 16,
                    items: { type: 'string', maxLength: 1000 },
                  },
                  verification: { type: 'string', minLength: 1, maxLength: 1000 },
                  revisitWhen: { type: 'string', minLength: 1, maxLength: 1000 },
                  evidencePaths: {
                    type: 'array',
                    maxItems: 20,
                    items: { type: 'string', maxLength: 240 },
                  },
                },
                required: [
                  'repositoryId',
                  'aspect',
                  'slug',
                  'title',
                  'status',
                  'context',
                  'drivers',
                  'options',
                  'decision',
                  'consequences',
                  'verification',
                  'revisitWhen',
                  'evidencePaths',
                ],
                additionalProperties: false,
              },
            },
          },
          required: ['projectName', 'repositories'],
          additionalProperties: false,
        },
      },
      required: ['architecture'],
      additionalProperties: false,
    },
    outputSchema: { type: 'object' },
  },
  {
    name: 'blueprint_plan_bundle_upgrade',
    description:
      'Compare a proposed agent toolkit bundle with host-supplied files. Return create, unchanged, and review operations without writing files.',
    inputSchema: {
      type: 'object',
      properties: {
        framework: { type: 'string' },
        language: { type: 'string' },
        clients: {
          type: 'array',
          items: { type: 'string', enum: ['portable', 'codex', 'claude'] },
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
        existingFiles: {
          type: 'array',
          maxItems: 500,
          items: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              content: { type: 'string', maxLength: 250000 },
            },
            required: ['path'],
            additionalProperties: false,
          },
        },
        inventoryComplete: { type: 'boolean' },
        detail: { type: 'string', enum: ['full', 'summary'] },
        paths: { type: 'array', items: { type: 'string' }, maxItems: 500 },
        baseline: {
          type: 'object',
          properties: {
            version: { type: 'integer', const: 1 },
            files: {
              type: 'array',
              items: {
                type: 'object',
                properties: { path: { type: 'string' }, sha256: { type: 'string' } },
                required: ['path', 'sha256'],
                additionalProperties: false,
              },
            },
          },
          required: ['version', 'files'],
          additionalProperties: false,
        },
      },
      required: ['existingFiles'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        clients: { type: 'array' },
        files: { type: 'array' },
        preservedPaths: { type: 'array' },
        guidance: { type: 'string' },
      },
      required: ['clients', 'files', 'preservedPaths', 'guidance'],
    },
  },
  {
    name: 'blueprint_plan_workflow',
    description:
      'Automatically recommend a task workflow and a bounded default scope. Keep work in the active repository and expand only when requested or required by verified evidence. Pass the user request and repository context already discovered by the host.',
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
    outputSchema: { type: 'object' },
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
        detail: { type: 'string', enum: ['full', 'summary'] },
        paths: { type: 'array', items: { type: 'string' }, maxItems: 500 },
      },
      additionalProperties: false,
    },
  },
];

for (const definition of TOOL_DEFINITIONS) {
  assertSupportedSchema(definition.inputSchema as ToolSchema, `${definition.name}.inputSchema`);
  if ('outputSchema' in definition)
    assertSupportedSchema(definition.outputSchema as ToolSchema, `${definition.name}.outputSchema`);
}

function createToolResult(value: unknown, outputSchema?: ToolSchema) {
  if (outputSchema) {
    try {
      validateSchema(value, outputSchema, 'result');
    } catch {
      throw new Error('Tool result does not match its advertised output schema.');
    }
  }
  return {
    content: [
      { type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) },
    ],
    ...(value !== null && typeof value === 'object' && !Array.isArray(value)
      ? { structuredContent: value }
      : {}),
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
  const definition = TOOL_DEFINITIONS.find((tool) => tool.name === name);
  if (definition) validateSchema(args, definition.inputSchema as ToolSchema, 'arguments');
  const returnResult = (value: unknown) =>
    createToolResult(
      value,
      definition && 'outputSchema' in definition
        ? (definition.outputSchema as ToolSchema)
        : undefined,
    );
  switch (name) {
    case 'blueprint_plan_repo_baseline':
      if (!Array.isArray(args.repositories)) throw new Error('Repository inventory is required.');
      return returnResult(
        planRepoBaseline({
          workspace: args.workspace,
          repositories: args.repositories,
          clients: args.clients,
          include: args.include,
          agents: args.agents,
          skills: args.skills,
          rules: args.rules,
          detail: args.detail,
        }),
      );
    case 'blueprint_plan_docs':
      if (typeof args.action !== 'string') throw new Error('Documentation action is required.');
      return returnResult(
        planDocumentation({
          action: args.action,
          topics: args.topics,
          documents: args.documents,
          evidence: args.evidence,
          changedPaths: args.changedPaths,
        }),
      );
    case 'blueprint_plan_project_architecture':
      if (!args.architecture) throw new Error('Project architecture evidence is required.');
      return returnResult(planProjectArchitecture(args.architecture));
    case 'blueprint_plan_bundle_upgrade':
      if (!Array.isArray(args.existingFiles))
        throw new Error('Existing file inventory is required.');
      return returnResult(
        planBundleUpgrade({
          framework: args.framework || 'generic',
          language: args.language || '',
          clients: args.clients || [consumingClient],
          include: args.include,
          agents: args.agents,
          skills: args.skills,
          rules: args.rules,
          existingFiles: args.existingFiles,
          inventoryComplete: args.inventoryComplete,
          baseline: args.baseline,
          detail: args.detail,
          paths: args.paths,
        }),
      );
    case 'blueprint_list_profiles':
      return returnResult(listArtifactIds('framework'));
    case 'blueprint_list_rules':
      return returnResult(listArtifactIds('rule'));
    case 'blueprint_get_rule': {
      const rule = requireArtifactId(args.name, 'rule');
      return returnResult(getArtifact({ id: rule, kind: 'rule' }));
    }
    case 'blueprint_get_framework_guide': {
      if (typeof args.framework !== 'string') throw new Error('Framework name is required.');
      return returnResult(getArtifact({ id: args.framework, kind: 'framework' }));
    }
    case 'blueprint_list_artifacts':
      return returnResult(listArtifacts({ kind: args.kind }));
    case 'blueprint_plan_workflow':
      return returnResult(
        args.hookEventName === 'UserPromptSubmit'
          ? JSON.parse(getPromptHookContext(args))
          : recommendWorkflow(args),
      );
    case 'blueprint_get_artifact':
      if (typeof args.id !== 'string') throw new Error('Artifact ID is required.');
      return returnResult(
        getArtifact({
          id: args.id,
          kind: args.kind,
          framework: args.framework || 'generic',
          language: args.language || '',
        }),
      );
    case 'blueprint_compose_bundle': {
      const bundle = composeBundle({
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
        paths: args.paths,
      });
      return returnResult(args.detail === 'summary' ? summarizeBundle(bundle) : bundle);
    }
    default:
      throw new Error(`Unknown tool: ${String(name)}`);
  }
}

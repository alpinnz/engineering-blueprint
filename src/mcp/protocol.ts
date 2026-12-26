/** MCP JSON-RPC adapter for the provider-neutral Engineering Blueprint toolkit. */
import { TOOL_DEFINITIONS, callTool } from './tools.js';
import { getResourceContents, listResources } from './resources.js';
import { getPrompt, listPrompts } from './prompts.js';
import type { ClientName } from '../bundle/client-adapters.js';
import type { ToolArgs } from './tools.js';

export interface McpMessage {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: {
    clientInfo?: { name?: string };
    name?: string;
    arguments?: ToolArgs;
    uri?: string;
    _meta?: Record<string, unknown>;
  } & Record<string, unknown>;
}

export interface McpResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

const LEGACY_PROTOCOL_VERSION = '2025-06-18';
const MODERN_PROTOCOL_VERSION = '2026-07-28';
const PROTOCOL_VERSION_KEY = 'io.modelcontextprotocol/protocolVersion';
const CLIENT_INFO_KEY = 'io.modelcontextprotocol/clientInfo';
const SERVER_INSTRUCTIONS = [
  'Engineering Blueprint is a read-only, provider-neutral engineering toolkit. It does not inspect or change the connected repository.',
  'For software-development requests, automatically inspect the active repository using the host tools, identify confirmed Git provider, languages, frameworks, design system, APIs, data stores, CI and deployment tooling, then call blueprint_plan_workflow with the task and confirmed context. Do this without asking the user to call the MCP tool.',
  'The Node.js runtime belongs only to this MCP server. Never infer or recommend Node.js for the connected repository unless its own files confirm that stack.',
  'Use the planner output to select only relevant specialist roles, skills and rules. Fetch or compose those artifacts with blueprint_get_artifact or blueprint_compose_bundle. For broad bundle discovery, request detail=summary first, then fetch selected paths in full. Treat roles as perspectives unless the host supports subagents.',
  'For documentation work, inspect the active repository and use blueprint_plan_docs with host-supplied evidence. For toolkit upgrades, use blueprint_plan_bundle_upgrade and review differences before applying files.',
  'For workspace or repository baseline setup, inspect the workspace and each repository with host tools and call blueprint_plan_repo_baseline with their module, specification, and existing-file inventories. Review and apply proposals separately in the workspace and each repository.',
  'The toolkit is provider-neutral over MCP and portable AGENTS.md/skills. Codex and Claude have optional native layouts and prompt hooks; do not claim another host supports them without checking that host documentation.',
  'Follow the actual repository conventions and configured commands. Never invent checks, framework versions, provider capabilities or runtime results.',
].join(' ');
function detectClient(name: unknown): ClientName {
  if (typeof name !== 'string') return 'portable';
  if (/codex/i.test(name)) return 'codex';
  if (/claude/i.test(name)) return 'claude';
  return 'portable';
}

export class McpProtocol {
  private consumingClient: ClientName = 'portable';

  constructor(private readonly serverVersion: string) {
    if (typeof serverVersion !== 'string' || !serverVersion)
      throw new Error('A server version is required to create the MCP protocol adapter.');
  }

  dispatchMcpRequest(input: unknown): McpResponse | null {
    const message = input as McpMessage | null;
    const id =
      message && typeof message === 'object' && !Array.isArray(message) ? message.id : null;
    const validId =
      id === undefined ||
      id === null ||
      typeof id === 'string' ||
      (typeof id === 'number' && Number.isFinite(id));
    if (
      !message ||
      typeof message !== 'object' ||
      Array.isArray(message) ||
      message.jsonrpc !== '2.0' ||
      typeof message.method !== 'string' ||
      !message.method ||
      !validId
    )
      return {
        jsonrpc: '2.0',
        id: validId && id !== undefined ? id : null,
        error: { code: -32600, message: 'Invalid Request' },
      };
    if (message.id === undefined) return null;
    if (
      message.params !== undefined &&
      (!message.params || typeof message.params !== 'object' || Array.isArray(message.params))
    )
      return {
        jsonrpc: '2.0',
        id: message.id,
        error: { code: -32602, message: 'Invalid params' },
      };
    const base: Pick<McpResponse, 'jsonrpc' | 'id'> = { jsonrpc: '2.0', id: message.id };
    const requestedVersion = message.params?._meta?.[PROTOCOL_VERSION_KEY];
    if (requestedVersion !== undefined && requestedVersion !== MODERN_PROTOCOL_VERSION)
      return {
        ...base,
        error: {
          code: -32022,
          message: 'Unsupported protocol version',
          data: { supported: [MODERN_PROTOCOL_VERSION], requested: String(requestedVersion) },
        },
      };
    const modern =
      message.method === 'server/discover' || requestedVersion === MODERN_PROTOCOL_VERSION;
    const serverInfo = { name: 'engineering-blueprint', version: this.serverVersion };
    const clientInfo = message.params?._meta?.[CLIENT_INFO_KEY];
    const client = modern
      ? detectClient(
          clientInfo && typeof clientInfo === 'object'
            ? (clientInfo as { name?: unknown }).name
            : undefined,
        )
      : this.consumingClient;
    try {
      let value;
      switch (message.method) {
        case 'server/discover':
          value = {
            supportedVersions: [MODERN_PROTOCOL_VERSION],
            capabilities: { tools: {}, resources: {}, prompts: {} },
            instructions: SERVER_INSTRUCTIONS,
            ttlMs: 3600000,
            cacheScope: 'public',
          };
          break;
        case 'initialize':
          this.consumingClient = detectClient(message.params?.clientInfo?.name);
          value = {
            protocolVersion: LEGACY_PROTOCOL_VERSION,
            instructions: SERVER_INSTRUCTIONS,
            capabilities: {
              tools: { listChanged: false },
              resources: { listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo,
          };
          break;
        case 'ping':
          value = {};
          break;
        case 'tools/list':
          value = { tools: TOOL_DEFINITIONS };
          break;
        case 'tools/call':
          value = callTool(message.params?.name, message.params?.arguments, client);
          break;
        case 'resources/list':
          value = { resources: listResources() };
          break;
        case 'resources/read':
          value = {
            contents: [
              {
                uri: message.params?.uri,
                mimeType: 'text/markdown',
                text: getResourceContents(message.params?.uri),
              },
            ],
          };
          break;
        case 'prompts/list':
          value = { prompts: listPrompts() };
          break;
        case 'prompts/get':
          value = getPrompt(message.params?.name, message.params?.arguments, client);
          break;
        default:
          return {
            ...base,
            error: { code: -32601, message: `Method not found: ${message.method}` },
          };
      }
      if (modern) {
        const result = value as Record<string, unknown>;
        value = {
          resultType: 'complete',
          ...result,
          _meta: {
            ...(result._meta && typeof result._meta === 'object' ? result._meta : {}),
            'io.modelcontextprotocol/serverInfo': serverInfo,
          },
        };
        if (
          ['tools/list', 'resources/list', 'prompts/list', 'resources/read'].includes(
            message.method,
          )
        )
          value = { ...value, ttlMs: 3600000, cacheScope: 'public' };
      }
      return { ...base, result: value };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (message.method === 'tools/call')
        return {
          ...base,
          result: {
            ...(modern ? { resultType: 'complete' } : {}),
            ...(modern ? { _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo } } : {}),
            isError: true,
            content: [{ type: 'text', text: errorMessage }],
          },
        };
      return { ...base, error: { code: -32602, message: errorMessage } };
    }
  }
}

export function createMcpProtocol({ serverVersion }: { serverVersion: string }): McpProtocol {
  return new McpProtocol(serverVersion);
}

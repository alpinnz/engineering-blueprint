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
  } & Record<string, unknown>;
}

export interface McpResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string };
}

const PROTOCOL_VERSION = '2025-06-18';
const SERVER_INSTRUCTIONS = [
  'Engineering Blueprint is a read-only, provider-neutral engineering toolkit. It does not inspect or change the connected repository.',
  'For software-development requests, automatically inspect the active repository using the host tools, identify confirmed Git provider, languages, frameworks, design system, APIs, data stores, CI and deployment tooling, then call blueprint_plan_workflow with the task and confirmed context. Do this without asking the user to call the MCP tool.',
  'The Node.js runtime belongs only to this MCP server. Never infer or recommend Node.js for the connected repository unless its own files confirm that stack.',
  'Use the planner output to select only relevant specialist roles, skills and rules. Fetch or compose those artifacts with blueprint_get_artifact or blueprint_compose_bundle. Treat roles as perspectives unless the host supports subagents.',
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

  dispatchMcpRequest(message: McpMessage | null): McpResponse | null {
    if (!message || typeof message !== 'object' || !message.method || message.id === undefined)
      return null;
    const base: Pick<McpResponse, 'jsonrpc' | 'id'> = { jsonrpc: '2.0', id: message.id };
    try {
      let value;
      switch (message.method) {
        case 'initialize':
          this.consumingClient = detectClient(message.params?.clientInfo?.name);
          value = {
            protocolVersion: PROTOCOL_VERSION,
            instructions: SERVER_INSTRUCTIONS,
            capabilities: {
              tools: { listChanged: false },
              resources: { listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: {
              name: 'engineering-blueprint',
              version: this.serverVersion,
            },
          };
          break;
        case 'ping':
          value = {};
          break;
        case 'tools/list':
          value = { tools: TOOL_DEFINITIONS };
          break;
        case 'tools/call':
          value = callTool(message.params?.name, message.params?.arguments, this.consumingClient);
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
          value = getPrompt(message.params?.name, message.params?.arguments, this.consumingClient);
          break;
        default:
          return {
            ...base,
            error: { code: -32601, message: `Method not found: ${message.method}` },
          };
      }
      return { ...base, result: value };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (message.method === 'tools/call')
        return {
          ...base,
          result: { isError: true, content: [{ type: 'text', text: errorMessage }] },
        };
      return { ...base, error: { code: -32602, message: errorMessage } };
    }
  }
}

export function createMcpProtocol({ serverVersion }: { serverVersion: string }): McpProtocol {
  return new McpProtocol(serverVersion);
}

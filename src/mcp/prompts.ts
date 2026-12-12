import type { ClientName } from '../bundle/client-adapters.js';

interface PromptArgs {
  scope?: string;
  framework?: string;
  language?: string;
  client?: string;
  agents?: string[];
  skills?: string[];
}

export function listPrompts() {
  return [
    {
      name: 'engineering_review',
      description: 'Review code using Engineering Blueprint rules.',
      arguments: [{ name: 'scope', description: 'Files or feature to review', required: true }],
    },
    {
      name: 'compose_engineering_package',
      description:
        'Select and compose portable or host-specific agents, skills, rules, and optional hooks.',
      arguments: [
        {
          name: 'framework',
          description: 'Framework or stack label, such as react or a custom value',
          required: false,
        },
        { name: 'language', description: 'Language, such as typescript', required: false },
        {
          name: 'client',
          description: 'portable, codex, claude, or both native clients',
          required: false,
        },
        { name: 'agents', description: 'Agent IDs to include, such as reviewer', required: false },
        {
          name: 'skills',
          description: 'Skill IDs to include, such as testing-strategy',
          required: false,
        },
      ],
    },
  ];
}

export function getPrompt(
  name: string | undefined,
  input: PromptArgs | undefined,
  client: ClientName,
) {
  if (name === 'engineering_review')
    return {
      description: 'Engineering code review workflow',
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Review ${String(input?.scope ?? 'the project')} using blueprint://rules/code-review and blueprint://rules/security. Report actionable findings with severity and file references.`,
          },
        },
      ],
    };

  if (name === 'compose_engineering_package') {
    const args = input || {};
    return {
      description: 'Read-only agent-toolkit composition workflow',
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Compose a read-only agent toolkit bundle for framework=${String(args.framework || 'generic')}, language=${String(args.language || '')}, clients=${String(args.client || client)}, agents=${String(args.agents || 'recommended')}, skills=${String(args.skills || 'recommended')}. Use blueprint_plan_workflow first when a concrete task is available. Inspect the repository yourself; the MCP server does not. Include only relevant artifacts. For Codex or Claude, include the optional UserPromptSubmit MCP hook when automatic planning is requested and explain that the host may require hook trust review.`,
          },
        },
      ],
    };
  }
  throw new Error('Unknown prompt');
}
